<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ChangePasswordRequest;
use App\Http\Requests\Api\V1\UpdateLockScreenPreferencesRequest;
use App\Http\Requests\Api\V1\UpdateNotificationPreferencesRequest;
use App\Http\Requests\Api\V1\UpdatePrivacyPreferencesRequest;
use App\Http\Requests\Api\V1\UpdateProfileRequest;
use App\Http\Requests\Api\V1\UpdateSessionSettingsRequest;
use App\Http\Requests\Api\V1\UploadAvatarRequest;
use App\Http\Resources\AdminActivityResource;
use App\Http\Resources\LoginHistoryResource;
use App\Http\Resources\SessionResource;
use App\Http\Resources\UserResource;
use App\Models\AdminActivity;
use App\Models\LoginHistory;
use App\Models\User;
use App\Services\ActivityLogger;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    public function __construct(
        private readonly ActivityLogger $activityLogger,
    ) {}

    /**
     * Get the authenticated admin profile.
     */
    public function show(Request $request): JsonResponse
    {
        return ApiResponse::success([
            'user' => new UserResource($request->user()),
        ]);
    }

    /**
     * Update the authenticated admin profile.
     */
    public function update(UpdateProfileRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $user->fill([
            'name' => $request->string('name')->trim()->toString(),
            'email' => Str::lower($request->string('email')->trim()->toString()),
            'status' => $request->string('status')->toString(),
        ]);

        $user->save();

        $this->activityLogger->log($user, 'Updated profile information', 'settings');

        return ApiResponse::success([
            'user' => new UserResource($user->fresh()),
        ], 'Profile updated successfully.');
    }

    /**
     * Upload and save the authenticated admin avatar.
     */
    public function uploadAvatar(UploadAvatarRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->avatar && Storage::disk('public')->exists($user->avatar)) {
            Storage::disk('public')->delete($user->avatar);
        }

        $path = $request->file('avatar')->store('avatars', 'public');

        $user->avatar = $path;
        $user->save();

        $this->activityLogger->log($user, 'Updated profile photo', 'settings');

        return ApiResponse::success([
            'user' => new UserResource($user->fresh()),
        ], 'Profile photo updated successfully.');
    }

    /**
     * Remove the authenticated admin avatar.
     */
    public function deleteAvatar(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->avatar && Storage::disk('public')->exists($user->avatar)) {
            Storage::disk('public')->delete($user->avatar);
        }

        $user->avatar = null;
        $user->save();

        $this->activityLogger->log($user, 'Removed profile photo', 'settings');

        return ApiResponse::success([
            'user' => new UserResource($user->fresh()),
        ], 'Profile photo removed successfully.');
    }

    /**
     * Update the authenticated admin password.
     */
    public function changePassword(ChangePasswordRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if (! Hash::check($request->string('current_password')->toString(), $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Current password is incorrect.'],
            ]);
        }

        $user->password = $request->string('password')->toString();
        $user->save();

        // Keep the current session; revoke other device tokens.
        $currentTokenId = $user->currentAccessToken()?->getKey();
        $user->tokens()
            ->when($currentTokenId, fn ($query) => $query->where('_id', '!=', $currentTokenId))
            ->delete();

        $this->activityLogger->log($user, 'Changed account password', 'settings');

        return ApiResponse::success(null, 'Password updated successfully.');
    }

    /**
     * Recent login attempts for the authenticated admin.
     */
    public function loginHistory(Request $request): JsonResponse
    {
        $entries = LoginHistory::query()
            ->where('user_id', (string) $request->user()->getKey())
            ->orderByDesc('created_at')
            ->limit(20)
            ->get();

        return ApiResponse::success([
            'items' => LoginHistoryResource::collection($entries),
        ]);
    }

    /**
     * Recent dashboard actions for the authenticated admin.
     */
    public function activityLog(Request $request): JsonResponse
    {
        $entries = AdminActivity::query()
            ->where('user_id', (string) $request->user()->getKey())
            ->orderByDesc('created_at')
            ->limit(30)
            ->get();

        return ApiResponse::success([
            'items' => AdminActivityResource::collection($entries),
        ]);
    }

    /**
     * Get notification preferences for the authenticated admin.
     */
    public function notificationPreferences(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return ApiResponse::success([
            'preferences' => $user->resolvedNotificationPreferences(),
        ]);
    }

    /**
     * Update notification preferences for the authenticated admin.
     */
    public function updateNotificationPreferences(UpdateNotificationPreferencesRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $user->notification_preferences = [
            'enabled' => $request->boolean('enabled'),
            'sound' => $request->boolean('sound'),
            'in_app' => $request->boolean('in_app'),
            'reports' => $request->boolean('reports'),
            'system' => $request->boolean('system'),
        ];
        $user->save();

        $this->activityLogger->log($user, 'Updated notification preferences', 'settings');

        return ApiResponse::success([
            'preferences' => $user->resolvedNotificationPreferences(),
        ], 'Notification preferences updated successfully.');
    }

    /**
     * List active sessions (Sanctum tokens) for the authenticated admin.
     */
    public function sessions(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $currentId = (string) ($user->currentAccessToken()?->getKey() ?? '');

        $tokens = $user->tokens()
            ->orderByDesc('last_used_at')
            ->orderByDesc('created_at')
            ->get();

        $items = $tokens->map(
            fn ($token) => (new SessionResource($token, $currentId))->resolve()
        )->values();

        return ApiResponse::success([
            'items' => $items,
            'session_timeout_minutes' => $user->resolvedSessionTimeoutMinutes(),
        ]);
    }

    /**
     * Update session timeout preference.
     */
    public function updateSessionSettings(UpdateSessionSettingsRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $user->session_timeout_minutes = $request->input('session_timeout_minutes');
        $user->save();

        $timeout = $user->resolvedSessionTimeoutMinutes();
        $label = $timeout === null ? 'Never' : ($timeout === 60 ? '1 hour' : "{$timeout} minutes");

        $this->activityLogger->log($user, "Updated session timeout to {$label}", 'settings');

        return ApiResponse::success([
            'session_timeout_minutes' => $timeout,
        ], 'Session settings updated successfully.');
    }

    /**
     * Revoke a single session/token.
     */
    public function revokeSession(Request $request, string $tokenId): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $currentId = (string) ($user->currentAccessToken()?->getKey() ?? '');

        if ($tokenId === $currentId) {
            return ApiResponse::error('You cannot revoke your current session. Use logout instead.', 422);
        }

        $token = $user->tokens()->where('_id', $tokenId)->first()
            ?? $user->tokens()->where('id', $tokenId)->first();

        if (! $token) {
            return ApiResponse::error('Session not found.', 404);
        }

        $token->delete();

        $this->activityLogger->log($user, 'Revoked a device session', 'settings');

        return ApiResponse::success(null, 'Session revoked successfully.');
    }

    /**
     * Get lock screen preferences.
     */
    public function lockScreenPreferences(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return ApiResponse::success([
            'preferences' => $user->resolvedLockScreenPreferences(),
        ]);
    }

    /**
     * Update lock screen preferences.
     */
    public function updateLockScreenPreferences(UpdateLockScreenPreferencesRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $user->lock_screen_preferences = [
            'enabled' => $request->boolean('enabled'),
            'require_password' => $request->boolean('require_password'),
            'auto_lock' => $request->boolean('auto_lock'),
        ];
        $user->save();

        $this->activityLogger->log($user, 'Updated lock screen preferences', 'settings');

        return ApiResponse::success([
            'preferences' => $user->resolvedLockScreenPreferences(),
        ], 'Lock screen preferences updated successfully.');
    }

    /**
     * Get privacy preferences.
     */
    public function privacyPreferences(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return ApiResponse::success([
            'preferences' => $user->resolvedPrivacyPreferences(),
        ]);
    }

    /**
     * Update privacy preferences.
     */
    public function updatePrivacyPreferences(UpdatePrivacyPreferencesRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $user->privacy_preferences = [
            'hide_sensitive' => $request->boolean('hide_sensitive'),
            'blur_content' => $request->boolean('blur_content'),
        ];
        $user->save();

        $this->activityLogger->log($user, 'Updated privacy preferences', 'settings');

        return ApiResponse::success([
            'preferences' => $user->resolvedPrivacyPreferences(),
        ], 'Privacy preferences updated successfully.');
    }
}
