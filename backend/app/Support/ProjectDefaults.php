<?php

namespace App\Support;

final class ProjectDefaults
{
    /**
     * @return list<array{id: string, name: string, status: string, description: string}>
     */
    public static function features(): array
    {
        return [
            ['id' => 'chat', 'name' => 'Chat', 'status' => 'enabled', 'description' => 'Real-time messaging between users'],
            ['id' => 'conversational-ai', 'name' => 'Conversational AI Engine', 'status' => 'beta', 'description' => 'AI-powered conversation management'],
            ['id' => 'signaling', 'name' => 'Signaling', 'status' => 'enabled', 'description' => 'Real-time signaling for calls and presence'],
            ['id' => 'whiteboard', 'name' => 'Whiteboard', 'status' => 'coming_soon', 'description' => 'Collaborative whiteboard sessions'],
            ['id' => 'cloud-recording', 'name' => 'Cloud Recording', 'status' => 'disabled', 'description' => 'Record and store sessions in the cloud'],
            ['id' => 'media-push', 'name' => 'Media Push', 'status' => 'disabled', 'description' => 'Push media streams to CDN'],
            ['id' => 'notifications', 'name' => 'Notifications', 'status' => 'enabled', 'description' => 'Push notification delivery'],
            ['id' => 'media-pull', 'name' => 'Media Pull', 'status' => 'coming_soon', 'description' => 'Pull media streams from external sources'],
            ['id' => 'media-gateway', 'name' => 'Media Gateway', 'status' => 'coming_soon', 'description' => 'Gateway for media processing'],
            ['id' => 'flexible-classroom', 'name' => 'Flexible Classroom', 'status' => 'coming_soon', 'description' => 'Virtual classroom solution'],
            ['id' => 'cloud-proxy', 'name' => 'Cloud Proxy', 'status' => 'disabled', 'description' => 'Proxy for firewall traversal'],
            ['id' => 'co-host-auth', 'name' => 'Co-Host Authentication', 'status' => 'disabled', 'description' => 'Multi-host authentication system'],
            ['id' => 'speech-to-text', 'name' => 'Real-Time Speech-to-Text', 'status' => 'beta', 'description' => 'Live transcription of audio streams'],
            ['id' => 'video-screenshot', 'name' => 'Video Screenshot Upload', 'status' => 'disabled', 'description' => 'Capture and upload video screenshots'],
        ];
    }

    /**
     * @return list<array{id: string, label: string, enabled: bool}>
     */
    public static function permissions(): array
    {
        return [
            ['id' => 'u2u-chat', 'label' => 'Allow User to User Chat', 'enabled' => true],
            ['id' => 'u2b-chat', 'label' => 'Allow User to Business Chat', 'enabled' => true],
            ['id' => 'support-chat', 'label' => 'Allow Support Chat', 'enabled' => false],
            ['id' => 'internal-chat', 'label' => 'Allow Internal Chat', 'enabled' => false],
            ['id' => 'file-upload', 'label' => 'Allow File Upload', 'enabled' => true],
            ['id' => 'voice-messages', 'label' => 'Allow Voice Messages', 'enabled' => true],
            ['id' => 'notifications', 'label' => 'Allow Notifications', 'enabled' => true],
            ['id' => 'signaling', 'label' => 'Allow Signaling', 'enabled' => false],
            ['id' => 'future-calls', 'label' => 'Allow Future Calls', 'enabled' => false],
            ['id' => 'future-livestreams', 'label' => 'Allow Future Live Streams', 'enabled' => false],
        ];
    }

    /**
     * @param  list<string>  $modules
     * @return list<array{id: string, name: string, status: string, description: string}>
     */
    public static function featuresForModules(array $modules): array
    {
        $moduleIds = array_map(
            static fn (string $m): string => strtolower($m),
            $modules,
        );

        return array_map(static function (array $feature) use ($moduleIds): array {
            if (in_array($feature['id'], $moduleIds, true)) {
                $feature['status'] = 'enabled';
            }

            return $feature;
        }, self::features());
    }

    public static function generateAppId(): string
    {
        return bin2hex(random_bytes(16));
    }

    public static function generateSecret(): string
    {
        $chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        $secret = '';

        for ($i = 0; $i < 40; $i++) {
            $secret .= $chars[random_int(0, strlen($chars) - 1)];
        }

        return $secret;
    }

    public static function slugify(string $name): string
    {
        $slug = strtolower(trim($name));
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';

        return trim($slug, '-') ?: 'project';
    }
}
