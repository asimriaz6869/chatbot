<?php

namespace App\Http\Resources;

use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\PersonalAccessToken */
class SessionResource extends JsonResource
{
    public function __construct($resource, private readonly ?string $currentTokenId = null)
    {
        parent::__construct($resource);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $id = (string) $this->getKey();
        $isCurrent = $this->currentTokenId !== null && $id === (string) $this->currentTokenId;

        /** @var CarbonInterface|null $lastUsed */
        $lastUsed = $this->last_used_at ?? $this->created_at;

        return [
            'id' => $id,
            'device' => $this->device ?: ($this->name ?: 'Unknown device'),
            'location' => $this->location ?: $this->formatLocationFromIp($this->ip_address),
            'ip' => $this->ip_address,
            'current' => $isCurrent,
            'last_active' => $isCurrent ? 'Now' : $this->formatLastActive($lastUsed),
            'last_used_at' => $lastUsed?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }

    private function formatLocationFromIp(mixed $ip): string
    {
        $ip = (string) $ip;

        if ($ip === '' || $ip === '127.0.0.1' || $ip === '::1') {
            return 'Localhost';
        }

        if (str_starts_with($ip, '192.168.') || str_starts_with($ip, '10.') || str_starts_with($ip, '172.')) {
            return 'Local network';
        }

        return 'IP '.$ip;
    }

    private function formatLastActive(?CarbonInterface $date): string
    {
        if (! $date) {
            return 'Unknown';
        }

        if ($date->diffInMinutes(now()) < 2) {
            return 'Now';
        }

        if ($date->isToday()) {
            $hours = (int) $date->diffInHours(now());

            if ($hours < 1) {
                $minutes = max(1, (int) $date->diffInMinutes(now()));

                return $minutes.'m ago';
            }

            return $hours.'h ago';
        }

        if ($date->isYesterday()) {
            return '1d ago';
        }

        $days = max(1, (int) $date->diffInDays(now()));

        return $days.'d ago';
    }
}
