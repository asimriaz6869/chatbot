<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;

#[Fillable([
    'project_id',
    'ref_key',
    'name',
    'email',
    'status',
    'role',
    'avatar',
    'joined_at',
    'last_active',
])]
class ProjectMember extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'project_members';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'joined_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
