<?php

namespace Database\Seeders;

use App\Models\AdminActivity;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $user = User::query()->updateOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'LoCoNet Admin',
                'password' => Hash::make('admin123'),
                'role' => 'Administrator',
                'status' => 'online',
                'notification_preferences' => User::defaultNotificationPreferences(),
                'lock_screen_preferences' => User::defaultLockScreenPreferences(),
                'privacy_preferences' => User::defaultPrivacyPreferences(),
                'session_timeout_minutes' => 30,
                'email_verified_at' => now(),
            ],
        );

        $userId = (string) $user->getKey();

        if (! AdminActivity::query()->where('user_id', $userId)->exists()) {
            $samples = [
                ['action' => 'Blocked user @spambot22', 'type' => 'moderation', 'hours' => 2],
                ['action' => 'Resolved report #1482', 'type' => 'report', 'hours' => 3],
                ['action' => 'Updated chat rate limits', 'type' => 'settings', 'hours' => 5],
                ['action' => 'Reviewed conversation #8821', 'type' => 'review', 'hours' => 26],
                ['action' => 'Muted user @toxicuser', 'type' => 'moderation', 'hours' => 28],
            ];

            foreach ($samples as $sample) {
                $activity = new AdminActivity([
                    'user_id' => $userId,
                    'action' => $sample['action'],
                    'type' => $sample['type'],
                    'meta' => [],
                ]);
                $activity->created_at = now()->subHours($sample['hours']);
                $activity->updated_at = now()->subHours($sample['hours']);
                $activity->save();
            }
        }

        $this->call(ProjectSeeder::class);
        $this->call(ProjectDataSeeder::class);
    }
}
