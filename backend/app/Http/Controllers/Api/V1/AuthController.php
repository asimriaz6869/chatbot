<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\LoginHistoryService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function __construct(
        private readonly LoginHistoryService $loginHistory,
    ) {}

    /**
     * Authenticate an admin and issue a Sanctum API token.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $this->ensureIsNotRateLimited($request);

        $email = Str::lower($request->string('email')->toString());

        $user = User::query()
            ->where('email', $email)
            ->first();

        if (! $user || ! Hash::check($request->string('password')->toString(), $user->password)) {
            RateLimiter::hit($this->throttleKey($request), 60);

            if ($user) {
                $this->loginHistory->record($request, 'failed', $user, $email);
            }

            throw ValidationException::withMessages([
                'email' => ['These credentials do not match our records.'],
            ]);
        }

        RateLimiter::clear($this->throttleKey($request));

        $remember = $request->boolean('remember');
        $deviceName = $request->string('device_name')->toString()
            ?: $this->resolveDeviceName($request);

        // Invalidate previous tokens for this device label to avoid token sprawl.
        $user->tokens()
            ->where('name', $deviceName)
            ->delete();

        $expiresAt = $remember ? now()->addDays(30) : now()->addHours(12);

        $newToken = $user->createToken(
            $deviceName,
            ['*'],
            $expiresAt,
        );

        $deviceLabel = $this->loginHistory->resolveDeviceLabel($request);
        $ip = $request->ip() ?: 'unknown';

        $newToken->accessToken->forceFill([
            'device' => $deviceLabel,
            'ip_address' => $ip,
            'location' => $this->resolveLocation($ip),
        ])->save();

        $token = $newToken->plainTextToken;

        $this->loginHistory->record($request, 'success', $user, $email);

        return ApiResponse::success([
            'token' => $token,
            'token_type' => 'Bearer',
            'expires_at' => $expiresAt->toIso8601String(),
            'user' => new UserResource($user),
        ], 'Signed in successfully.');
    }

    /**
     * Return the currently authenticated user.
     */
    public function me(Request $request): JsonResponse
    {
        return ApiResponse::success([
            'user' => new UserResource($request->user()),
        ]);
    }

    /**
     * Revoke the current access token.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return ApiResponse::success(null, 'Signed out successfully.');
    }

    /**
     * Revoke every token for the authenticated user.
     */
    public function logoutAll(Request $request): JsonResponse
    {
        $request->user()?->tokens()->delete();

        return ApiResponse::success(null, 'Signed out from all devices.');
    }

    private function ensureIsNotRateLimited(LoginRequest $request): void
    {
        $key = $this->throttleKey($request);

        if (! RateLimiter::tooManyAttempts($key, 5)) {
            return;
        }

        $seconds = RateLimiter::availableIn($key);

        throw ValidationException::withMessages([
            'email' => [
                "Too many login attempts. Please try again in {$seconds} seconds.",
            ],
        ])->status(429);
    }

    private function throttleKey(LoginRequest $request): string
    {
        return Str::lower($request->string('email')->toString()).'|'.$request->ip();
    }

    private function resolveDeviceName(Request $request): string
    {
        $agent = Str::limit((string) $request->userAgent(), 80, '');

        return $agent !== '' ? $agent : 'admin-console';
    }

    private function resolveLocation(string $ip): string
    {
        if ($ip === '' || $ip === '127.0.0.1' || $ip === '::1' || $ip === 'unknown') {
            return 'Localhost';
        }

        if (str_starts_with($ip, '192.168.') || str_starts_with($ip, '10.') || preg_match('/^172\.(1[6-9]|2\d|3[0-1])\./', $ip)) {
            return 'Local network';
        }

        return 'IP '.$ip;
    }
}
