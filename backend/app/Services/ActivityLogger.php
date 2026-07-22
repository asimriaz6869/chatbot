<?php

namespace App\Services;

use App\Models\AdminActivity;
use App\Models\User;

class ActivityLogger
{
    /**
     * @param  array<string, mixed>  $meta
     */
    public function log(
        User $user,
        string $action,
        string $type = 'settings',
        array $meta = [],
    ): AdminActivity {
        return AdminActivity::query()->create([
            'user_id' => (string) $user->getKey(),
            'action' => $action,
            'type' => $type,
            'meta' => $meta,
        ]);
    }
}
