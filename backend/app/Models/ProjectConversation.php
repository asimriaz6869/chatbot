<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;

#[Fillable([
    'project_id',
    'ref_key',
    'title',
    'last_msg',
    'participant_ids',
    'participant_count',
    'status',
    'unread',
    'type',
    'last_activity_at',
])]
class ProjectConversation extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'project_conversations';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'participant_ids' => 'array',
            'participant_count' => 'integer',
            'unread' => 'integer',
            'last_activity_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
