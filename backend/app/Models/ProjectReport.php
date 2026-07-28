<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;

#[Fillable([
    'project_id',
    'ref_key',
    'content',
    'description',
    'type',
    'status',
    'reporter_name',
    'reporter_id',
    'reported_user_name',
    'reported_user_id',
    'conversation_id',
    'reported_message_id',
    'reported_at',
])]
class ProjectReport extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'project_reports';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'reported_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
