<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Project */
class ProjectResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'platform' => $this->platform,
            'platform_type' => $this->platform_type ?: 'Communication',
            'environment' => $this->environment,
            'auth_mode' => $this->auth_mode,
            'app_id' => $this->app_id,
            'primary_secret' => $this->primary_secret,
            'secondary_secret' => $this->secondary_secret,
            'api_base_url' => $this->api_base_url,
            'socket_url' => $this->socket_url,
            'token_endpoint' => $this->token_endpoint,
            'webhook_url' => $this->webhook_url,
            'allowed_origins' => $this->allowed_origins ?: [],
            'modules' => $this->modules ?: [],
            'features' => $this->features ?: [],
            'permissions' => $this->permissions ?: [],
            'archived' => (bool) $this->archived,
            'status' => $this->status ?: 'active',
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
