<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;

#[Fillable([
    'project_id',
    'ref_key',
    'text',
    'type',
    'occurred_at',
])]
class ProjectRealtimeEvent extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'project_realtime_events';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'occurred_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
