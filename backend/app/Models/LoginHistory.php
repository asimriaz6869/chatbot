<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;

#[Fillable([
    'user_id',
    'email',
    'ip_address',
    'user_agent',
    'device',
    'status',
])]
class LoginHistory extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'login_histories';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
