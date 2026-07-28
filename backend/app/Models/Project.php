<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;

#[Fillable([
    'user_id',
    'slug',
    'name',
    'platform',
    'platform_type',
    'environment',
    'auth_mode',
    'app_id',
    'primary_secret',
    'secondary_secret',
    'api_base_url',
    'socket_url',
    'token_endpoint',
    'webhook_url',
    'allowed_origins',
    'modules',
    'features',
    'permissions',
    'archived',
    'status',
    'temp_tokens',
])]
class Project extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'projects';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'allowed_origins' => 'array',
            'modules' => 'array',
            'features' => 'array',
            'permissions' => 'array',
            'temp_tokens' => 'array',
            'archived' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
