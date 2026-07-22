<?php

namespace App\Services;

use App\Models\LoginHistory;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class LoginHistoryService
{
    public function record(
        Request $request,
        string $status,
        ?User $user = null,
        ?string $email = null,
    ): LoginHistory {
        return LoginHistory::query()->create([
            'user_id' => $user ? (string) $user->getKey() : null,
            'email' => Str::lower($email ?: (string) $user?->email),
            'ip_address' => $request->ip() ?: 'unknown',
            'user_agent' => Str::limit((string) $request->userAgent(), 500, ''),
            'device' => $this->resolveDeviceLabel($request),
            'status' => $status,
        ]);
    }

    public function resolveDeviceLabel(Request $request): string
    {
        $agent = (string) $request->userAgent();

        if ($agent === '') {
            return 'Unknown device';
        }

        $browser = match (true) {
            Str::contains($agent, 'Edg/') => 'Edge',
            Str::contains($agent, 'Chrome') && ! Str::contains($agent, 'Edg/') => 'Chrome',
            Str::contains($agent, 'Firefox') => 'Firefox',
            Str::contains($agent, 'Safari') && ! Str::contains($agent, 'Chrome') => 'Safari',
            default => 'Browser',
        };

        $os = match (true) {
            Str::contains($agent, 'Windows') => 'Windows',
            Str::contains($agent, 'Mac OS X') || Str::contains($agent, 'Macintosh') => 'macOS',
            Str::contains($agent, 'iPhone') || Str::contains($agent, 'iPad') => 'iOS',
            Str::contains($agent, 'Android') => 'Android',
            Str::contains($agent, 'Linux') => 'Linux',
            default => 'Unknown OS',
        };

        return "{$browser} · {$os}";
    }
}
