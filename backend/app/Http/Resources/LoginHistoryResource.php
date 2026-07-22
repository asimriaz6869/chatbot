<?php

namespace App\Http\Resources;

use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\LoginHistory */
class LoginHistoryResource extends JsonResource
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
            'device' => $this->device ?: 'Unknown device',
            'ip' => $this->ip_address ?: 'unknown',
            'status' => $this->status === 'success' ? 'success' : 'failed',
            'occurred_at' => $occurredAt?->toIso8601String(),
            'date' => $occurredAt ? $this->formatOccurredAt($occurredAt) : 'Unknown',
        ];
    }

    private function formatOccurredAt(CarbonInterface $date): string
    {
        if ($date->isToday()) {
            return 'Today, '.$date->format('g:i A');
        }

        if ($date->isYesterday()) {
            return 'Yesterday, '.$date->format('g:i A');
        }

        return $date->format('M j, g:i A');
    }
}
