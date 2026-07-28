<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;

#[Fillable([
    'project_id',
    'conversation_id',
    'ref_key',
    'sender_id',
    'sender_name',
    'sender_avatar',
    'content',
    'type',
    'media_url',
    'sent_at',
])]
class ProjectMessage extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'project_messages';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sent_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
