<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\HasApiTokens;
use MongoDB\Laravel\Auth\User as Authenticatable;

#[Fillable(['name', 'email', 'password', 'status', 'role', 'avatar', 'notification_preferences', 'session_timeout_minutes', 'lock_screen_preferences', 'privacy_preferences'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $connection = 'mongodb';

    protected $collection = 'users';

    /**
     * Default inactivity logout timeout in minutes (null = never).
     */
    public function resolvedSessionTimeoutMinutes(): ?int
    {
        $attributes = $this->getAttributes();

        if (! array_key_exists('session_timeout_minutes', $attributes)) {
            return 30;
        }

        $value = $attributes['session_timeout_minutes'];

        return $value === null ? null : (int) $value;
    }

    /**
     * @return array<string, bool>
     */
    public static function defaultNotificationPreferences(): array
    {
        return [
            'enabled' => true,
            'sound' => true,
            'in_app' => true,
            'reports' => true,
            'system' => true,
        ];
    }

    /**
     * @return array<string, bool>
     */
    public function resolvedNotificationPreferences(): array
    {
        $stored = is_array($this->notification_preferences)
            ? $this->notification_preferences
            : [];

        return array_merge(self::defaultNotificationPreferences(), $stored);
    }

    /**
     * @return array<string, bool>
     */
    public static function defaultLockScreenPreferences(): array
    {
        return [
            'enabled' => true,
            'require_password' => true,
            'auto_lock' => true,
        ];
    }

    /**
     * @return array<string, bool>
     */
    public function resolvedLockScreenPreferences(): array
    {
        $stored = is_array($this->lock_screen_preferences)
            ? $this->lock_screen_preferences
            : [];

        return array_merge(self::defaultLockScreenPreferences(), $stored);
    }

    /**
     * @return array<string, bool>
     */
    public static function defaultPrivacyPreferences(): array
    {
        return [
            'hide_sensitive' => false,
            'blur_content' => false,
        ];
    }

    /**
     * @return array<string, bool>
     */
    public function resolvedPrivacyPreferences(): array
    {
        $stored = is_array($this->privacy_preferences)
            ? $this->privacy_preferences
            : [];

        return array_merge(self::defaultPrivacyPreferences(), $stored);
    }

    /**
     * Absolute URL for the stored avatar, or null when none is set.
     */
    public function avatarUrl(): ?string
    {
        if (! $this->avatar) {
            return null;
        }

        return Storage::disk('public')->url($this->avatar);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'notification_preferences' => 'array',
            'lock_screen_preferences' => 'array',
            'privacy_preferences' => 'array',
            'session_timeout_minutes' => 'integer',
        ];
    }
}
