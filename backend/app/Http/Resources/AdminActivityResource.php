<?php

namespace App\Http\Resources;

use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\AdminActivity */
class AdminActivityResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var CarbonInterface|null $occurredAt */
        $occurredAt = $this->created_at;

        return [
            'id' => (string) $this->id,
            'action' => $this->action,
            'type' => $this->type ?: 'settings',
            'time' => $occurredAt ? $this->formatRelative($occurredAt) : 'Unknown',
            'occurred_at' => $occurredAt?->toIso8601String(),
        ];
    }

    private function formatRelative(CarbonInterface $date): string
    {
        if ($date->isToday()) {
            $minutes = (int) $date->diffInMinutes(now());

            if ($minutes < 1) {
                return 'Just now';
            }

            if ($minutes < 60) {
                return $minutes === 1 ? '1 minute ago' : "{$minutes} minutes ago";
            }

            $hours = (int) $date->diffInHours(now());

            return $hours === 1 ? '1 hour ago' : "{$hours} hours ago";
        }

        if ($date->isYesterday()) {
            return 'Yesterday';
        }

        $days = (int) $date->diffInDays(now());

        if ($days < 7) {
            return $days === 1 ? '1 day ago' : "{$days} days ago";
        }

        return $date->format('M j, Y');
    }
}
