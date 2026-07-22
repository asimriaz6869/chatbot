<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\User;
use App\Support\ProjectDefaults;
use Illuminate\Database\Seeder;

class ProjectSeeder extends Seeder
{
    /**
     * Seed demo projects for the default admin.
     */
    public function run(): void
    {
        $user = User::query()->where('email', 'admin@gmail.com')->first();

        if (! $user) {
            return;
        }

        $userId = (string) $user->getKey();

        if (Project::query()->where('user_id', $userId)->exists()) {
            return;
        }

        $seeds = [
            [
                'name' => 'YekBun_Live',
                'platform' => 'YekBun',
                'platform_type' => 'Social & Live Streaming',
                'environment' => 'Live',
                'auth_mode' => 'Secure Mode',
                'modules' => ['Chat', 'Notifications', 'Signaling'],
                'allowed_origins' => ['https://yekbun.com', 'https://app.yekbun.com', 'https://admin.yekbun.com'],
                'webhook_url' => 'https://hooks.yekbun.com/loconet/events',
                'feature_overrides' => [
                    'chat' => 'enabled',
                    'signaling' => 'enabled',
                    'notifications' => 'enabled',
                    'conversational-ai' => 'beta',
                    'cloud-recording' => 'enabled',
                    'speech-to-text' => 'beta',
                ],
                'permission_overrides' => [
                    'u2u-chat' => true,
                    'u2b-chat' => true,
                    'support-chat' => true,
                    'file-upload' => true,
                    'voice-messages' => true,
                    'notifications' => true,
                    'signaling' => true,
                    'future-calls' => false,
                    'future-livestreams' => false,
                ],
            ],
            [
                'name' => 'Yahala_Live',
                'platform' => 'Yahala',
                'platform_type' => 'Communication & Messaging',
                'environment' => 'Live',
                'auth_mode' => 'Secure Mode',
                'modules' => ['Chat', 'Notifications'],
                'allowed_origins' => ['https://yahala.io', 'https://app.yahala.io'],
                'webhook_url' => null,
                'feature_overrides' => [
                    'chat' => 'enabled',
                    'notifications' => 'enabled',
                    'signaling' => 'disabled',
                    'conversational-ai' => 'disabled',
                    'media-push' => 'enabled',
                ],
                'permission_overrides' => [
                    'u2u-chat' => true,
                    'u2b-chat' => false,
                    'support-chat' => false,
                    'internal-chat' => true,
                    'file-upload' => true,
                    'voice-messages' => true,
                    'notifications' => true,
                    'signaling' => false,
                ],
            ],
            [
                'name' => 'LogiTeam_Chat',
                'platform' => 'LogiTeam',
                'platform_type' => 'Team Collaboration',
                'environment' => 'Dev',
                'auth_mode' => 'Testing Mode',
                'modules' => ['Chat'],
                'allowed_origins' => ['http://localhost:3000', 'https://dev.logiteam.dev'],
                'webhook_url' => 'https://dev.logiteam.dev/api/webhooks/loconet',
                'feature_overrides' => [
                    'chat' => 'enabled',
                    'notifications' => 'disabled',
                    'signaling' => 'disabled',
                ],
                'permission_overrides' => [
                    'u2u-chat' => true,
                    'u2b-chat' => true,
                    'support-chat' => false,
                    'internal-chat' => true,
                    'file-upload' => false,
                    'voice-messages' => false,
                    'notifications' => false,
                    'signaling' => false,
                    'future-calls' => true,
                ],
            ],
        ];

        foreach ($seeds as $seed) {
            $slug = ProjectDefaults::slugify($seed['name']);
            $features = ProjectDefaults::features();
            $permissions = ProjectDefaults::permissions();

            foreach ($features as &$feature) {
                if (isset($seed['feature_overrides'][$feature['id']])) {
                    $feature['status'] = $seed['feature_overrides'][$feature['id']];
                }
            }
            unset($feature);

            foreach ($permissions as &$permission) {
                if (array_key_exists($permission['id'], $seed['permission_overrides'])) {
                    $permission['enabled'] = (bool) $seed['permission_overrides'][$permission['id']];
                }
            }
            unset($permission);

            Project::query()->create([
                'user_id' => $userId,
                'slug' => $slug,
                'name' => $seed['name'],
                'platform' => $seed['platform'],
                'platform_type' => $seed['platform_type'],
                'environment' => $seed['environment'],
                'auth_mode' => $seed['auth_mode'],
                'app_id' => ProjectDefaults::generateAppId(),
                'primary_secret' => ProjectDefaults::generateSecret(),
                'secondary_secret' => null,
                'api_base_url' => "https://api.loconet.com/v1/projects/{$slug}",
                'socket_url' => "wss://realtime.loconet.com/socket/{$slug}",
                'token_endpoint' => "https://api.loconet.com/v1/projects/{$slug}/auth/token",
                'webhook_url' => $seed['webhook_url'],
                'allowed_origins' => $seed['allowed_origins'],
                'modules' => $seed['modules'],
                'features' => $features,
                'permissions' => $permissions,
                'archived' => false,
                'status' => 'active',
            ]);
        }
    }
}
