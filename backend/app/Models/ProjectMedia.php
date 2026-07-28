<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;

#[Fillable([
    'project_id',
    'ref_key',
    'name',
    'type',
    'size',
    'size_bytes',
    'uploaded_by',
    'conversation_id',
    'url',
    'flagged',
    'uploaded_at',
])]
class ProjectMedia extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'project_media';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'size_bytes' => 'integer',
            'flagged' => 'boolean',
            'uploaded_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
