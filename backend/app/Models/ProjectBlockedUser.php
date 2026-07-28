<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;

#[Fillable([
    'project_id',
    'ref_key',
    'user_id',
    'name',
    'email',
    'reason',
    'duration',
    'blocked_by',
    'blocked_at',
])]
class ProjectBlockedUser extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'project_blocked_users';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'blocked_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
