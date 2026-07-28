<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\ProjectBlockedUser;
use App\Models\ProjectConversation;
use App\Models\ProjectMedia;
use App\Models\ProjectMember;
use App\Models\ProjectMessage;
use App\Models\ProjectRealtimeEvent;
use App\Models\ProjectReport;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class ProjectDataSeeder extends Seeder
{
    /**
     * Seed demo users/conversations/media for existing demo projects.
     */
    public function run(): void
    {
        $projects = Project::query()->get()->keyBy('name');

        if ($projects->isEmpty()) {
            return;
        }

        $anyProjectId = (string) $projects->first()->getKey();

        if (ProjectMember::query()->where('project_id', $anyProjectId)->exists()) {
            return;
        }

        $users = [
            ['ref' => 'u1', 'name' => 'Ahmad Khalil', 'email' => 'ahmad@yekbun.com', 'status' => 'online', 'role' => 'Admin', 'project' => 'YekBun_Live', 'avatar' => 'AK', 'joined' => '2025-06-15', 'last' => 'Just now'],
            ['ref' => 'u2', 'name' => 'Sara Hassan', 'email' => 'sara@yekbun.com', 'status' => 'online', 'role' => 'User', 'project' => 'YekBun_Live', 'avatar' => 'SH', 'joined' => '2025-07-20', 'last' => '2m ago'],
            ['ref' => 'u3', 'name' => 'Omar Naji', 'email' => 'omar@yahala.io', 'status' => 'offline', 'role' => 'Moderator', 'project' => 'Yahala_Live', 'avatar' => 'ON', 'joined' => '2025-05-10', 'last' => '1h ago'],
            ['ref' => 'u4', 'name' => 'Lina Farah', 'email' => 'lina@yahala.io', 'status' => 'online', 'role' => 'User', 'project' => 'Yahala_Live', 'avatar' => 'LF', 'joined' => '2025-08-01', 'last' => '5m ago'],
            ['ref' => 'u5', 'name' => 'Kerem Yildiz', 'email' => 'kerem@logiteam.dev', 'status' => 'offline', 'role' => 'Admin', 'project' => 'LogiTeam_Chat', 'avatar' => 'KY', 'joined' => '2025-09-03', 'last' => '3h ago'],
            ['ref' => 'u6', 'name' => 'Dina Mansour', 'email' => 'dina@logiteam.dev', 'status' => 'online', 'role' => 'User', 'project' => 'LogiTeam_Chat', 'avatar' => 'DM', 'joined' => '2025-10-12', 'last' => 'Just now'],
            ['ref' => 'u7', 'name' => 'Rami Saleh', 'email' => 'rami@yekbun.com', 'status' => 'away', 'role' => 'Support', 'project' => 'YekBun_Live', 'avatar' => 'RS', 'joined' => '2025-04-22', 'last' => '15m ago'],
            ['ref' => 'u8', 'name' => 'Nour Issa', 'email' => 'nour@yahala.io', 'status' => 'online', 'role' => 'User', 'project' => 'Yahala_Live', 'avatar' => 'NI', 'joined' => '2025-11-05', 'last' => '1m ago'],
            ['ref' => 'u9', 'name' => 'Tarek Bazzi', 'email' => 'tarek@yekbun.com', 'status' => 'online', 'role' => 'User', 'project' => 'YekBun_Live', 'avatar' => 'TB', 'joined' => '2025-12-01', 'last' => '8m ago'],
            ['ref' => 'u10', 'name' => 'Maya Khoury', 'email' => 'maya@yahala.io', 'status' => 'offline', 'role' => 'Support', 'project' => 'Yahala_Live', 'avatar' => 'MK', 'joined' => '2025-09-18', 'last' => '2h ago'],
            ['ref' => 'u11', 'name' => 'Fadi Nassar', 'email' => 'fadi@logiteam.dev', 'status' => 'online', 'role' => 'Moderator', 'project' => 'LogiTeam_Chat', 'avatar' => 'FN', 'joined' => '2025-11-20', 'last' => 'Just now'],
            ['ref' => 'u12', 'name' => 'Hana Deeb', 'email' => 'hana@logiteam.dev', 'status' => 'away', 'role' => 'User', 'project' => 'LogiTeam_Chat', 'avatar' => 'HD', 'joined' => '2026-01-05', 'last' => '30m ago'],
        ];

        $memberIds = [];

        foreach ($users as $user) {
            $project = $projects->get($user['project']);
            if (! $project) {
                continue;
            }

            $member = ProjectMember::query()->create([
                'project_id' => (string) $project->getKey(),
                'ref_key' => $user['ref'],
                'name' => $user['name'],
                'email' => $user['email'],
                'status' => $user['status'],
                'role' => $user['role'],
                'avatar' => $user['avatar'],
                'joined_at' => Carbon::parse($user['joined']),
                'last_active' => $user['last'],
            ]);

            $memberIds[$user['ref']] = (string) $member->getKey();
        }

        $conversations = [
            ['ref' => 'c1', 'title' => 'Support Channel', 'last' => 'Issue resolved, closing ticket.', 'parts' => ['u1', 'u2', 'u7'], 'count' => 3, 'status' => 'active', 'project' => 'YekBun_Live', 'mins' => 2, 'unread' => 0, 'type' => 'support'],
            ['ref' => 'c2', 'title' => 'General Chat', 'last' => 'Welcome to the team!', 'parts' => ['u1', 'u2', 'u7', 'u9'], 'count' => 12, 'status' => 'active', 'project' => 'YekBun_Live', 'mins' => 5, 'unread' => 3, 'type' => 'group'],
            ['ref' => 'c3', 'title' => 'Dev Updates', 'last' => 'Build v2.4 deployed successfully.', 'parts' => ['u5', 'u6', 'u11'], 'count' => 5, 'status' => 'active', 'project' => 'LogiTeam_Chat', 'mins' => 15, 'unread' => 0, 'type' => 'group'],
            ['ref' => 'c4', 'title' => 'Customer Feedback', 'last' => 'New review submitted.', 'parts' => ['u3', 'u4', 'u8'], 'count' => 8, 'status' => 'idle', 'project' => 'Yahala_Live', 'mins' => 60, 'unread' => 1, 'type' => 'group'],
            ['ref' => 'c5', 'title' => 'Bug Reports', 'last' => 'Audio glitch on iOS fixed.', 'parts' => ['u5', 'u11', 'u12'], 'count' => 4, 'status' => 'active', 'project' => 'LogiTeam_Chat', 'mins' => 30, 'unread' => 0, 'type' => 'support'],
            ['ref' => 'c6', 'title' => 'Announcements', 'last' => 'Server maintenance tonight.', 'parts' => ['u3', 'u4', 'u8', 'u10'], 'count' => 20, 'status' => 'idle', 'project' => 'Yahala_Live', 'mins' => 180, 'unread' => 0, 'type' => 'group'],
            ['ref' => 'c7', 'title' => 'Ahmad & Sara DM', 'last' => 'The engagement numbers look great this month.', 'parts' => ['u1', 'u2'], 'count' => 2, 'status' => 'active', 'project' => 'YekBun_Live', 'mins' => 10, 'unread' => 1, 'type' => 'direct'],
            ['ref' => 'c8', 'title' => 'Moderation Team', 'last' => "I've drafted the new guidelines.", 'parts' => ['u3', 'u10'], 'count' => 2, 'status' => 'active', 'project' => 'Yahala_Live', 'mins' => 25, 'unread' => 2, 'type' => 'direct'],
        ];

        $conversationIds = [];

        foreach ($conversations as $c) {
            $project = $projects->get($c['project']);
            if (! $project) {
                continue;
            }

            $participantIds = array_values(array_filter(array_map(
                static fn (string $ref) => $memberIds[$ref] ?? null,
                $c['parts'],
            )));

            $convo = ProjectConversation::query()->create([
                'project_id' => (string) $project->getKey(),
                'ref_key' => $c['ref'],
                'title' => $c['title'],
                'last_msg' => $c['last'],
                'participant_ids' => $participantIds,
                'participant_count' => $c['count'],
                'status' => $c['status'],
                'unread' => $c['unread'],
                'type' => $c['type'],
                'last_activity_at' => now()->subMinutes($c['mins']),
            ]);

            $conversationIds[$c['ref']] = (string) $convo->getKey();
        }

        $messages = [
            ['ref' => 'msg1', 'c' => 'c1', 's' => 'u1', 'content' => 'Hi team, we have a new support ticket from a premium user.', 'at' => '2026-04-06T09:00:00Z'],
            ['ref' => 'msg2', 'c' => 'c1', 's' => 'u7', 'content' => "I'll take a look. What's the issue?", 'at' => '2026-04-06T09:01:00Z'],
            ['ref' => 'msg3', 'c' => 'c1', 's' => 'u2', 'content' => "They're having trouble with voice messages on Android.", 'at' => '2026-04-06T09:02:00Z'],
            ['ref' => 'msg4', 'c' => 'c1', 's' => 'u7', 'content' => "Got it. I'll check the logs and get back to you.", 'at' => '2026-04-06T09:03:00Z'],
            ['ref' => 'msg5', 'c' => 'c1', 's' => 'u1', 'content' => 'Thanks Rami. Issue resolved, closing ticket.', 'at' => '2026-04-06T09:15:00Z'],
            ['ref' => 'msg6', 'c' => 'c2', 's' => 'u2', 'content' => 'Welcome to the team everyone! 🎉', 'at' => '2026-04-06T08:30:00Z'],
            ['ref' => 'msg7', 'c' => 'c2', 's' => 'u9', 'content' => 'Thanks! Excited to be here.', 'at' => '2026-04-06T08:32:00Z'],
            ['ref' => 'msg8', 'c' => 'c2', 's' => 'u1', 'content' => 'Welcome aboard Tarek!', 'at' => '2026-04-06T08:35:00Z'],
            ['ref' => 'msg9', 'c' => 'c3', 's' => 'u5', 'content' => 'Build v2.4 has been deployed to staging.', 'at' => '2026-04-06T07:45:00Z'],
            ['ref' => 'msg10', 'c' => 'c3', 's' => 'u6', 'content' => 'Running integration tests now.', 'at' => '2026-04-06T07:50:00Z'],
            ['ref' => 'msg11', 'c' => 'c3', 's' => 'u11', 'content' => 'All tests passed ✅ Build v2.4 deployed successfully.', 'at' => '2026-04-06T08:00:00Z'],
            ['ref' => 'msg12', 'c' => 'c4', 's' => 'u4', 'content' => 'New review submitted by a user in Egypt.', 'at' => '2026-04-06T06:00:00Z'],
            ['ref' => 'msg13', 'c' => 'c4', 's' => 'u3', 'content' => "I'll review the feedback. Thanks Lina.", 'at' => '2026-04-06T06:10:00Z'],
            ['ref' => 'msg14', 'c' => 'c5', 's' => 'u11', 'content' => 'Found an audio glitch on iOS when switching channels.', 'at' => '2026-04-06T05:00:00Z'],
            ['ref' => 'msg15', 'c' => 'c5', 's' => 'u5', 'content' => 'Patch deployed. Audio glitch on iOS fixed.', 'at' => '2026-04-06T05:30:00Z'],
            ['ref' => 'msg16', 'c' => 'c6', 's' => 'u8', 'content' => 'Server maintenance tonight at 2 AM UTC.', 'at' => '2026-04-06T03:00:00Z'],
            ['ref' => 'msg17', 'c' => 'c7', 's' => 'u1', 'content' => 'Hey Sara, did you see the new analytics report?', 'at' => '2026-04-06T10:00:00Z'],
            ['ref' => 'msg18', 'c' => 'c7', 's' => 'u2', 'content' => 'Yes! The engagement numbers look great this month.', 'at' => '2026-04-06T10:02:00Z'],
            ['ref' => 'msg19', 'c' => 'c8', 's' => 'u3', 'content' => 'We need to discuss the moderation policy update.', 'at' => '2026-04-06T09:30:00Z'],
            ['ref' => 'msg20', 'c' => 'c8', 's' => 'u10', 'content' => "I've drafted the new guidelines. Sending them over.", 'at' => '2026-04-06T09:35:00Z'],
        ];

        $userMeta = collect($users)->keyBy('ref');
        $messageIds = [];

        foreach ($messages as $msg) {
            $senderRef = $msg['s'];
            $sender = $userMeta->get($senderRef);
            $convoId = $conversationIds[$msg['c']] ?? null;
            $senderId = $memberIds[$senderRef] ?? null;
            $projectName = $sender['project'] ?? null;
            $project = $projectName ? $projects->get($projectName) : null;

            if (! $convoId || ! $sender || ! $project || ! $senderId) {
                continue;
            }

            $created = ProjectMessage::query()->create([
                'project_id' => (string) $project->getKey(),
                'conversation_id' => $convoId,
                'ref_key' => $msg['ref'],
                'sender_id' => $senderId,
                'sender_name' => $sender['name'],
                'sender_avatar' => $sender['avatar'],
                'content' => $msg['content'],
                'type' => 'text',
                'media_url' => null,
                'sent_at' => Carbon::parse($msg['at']),
            ]);

            $messageIds[$msg['ref']] = (string) $created->getKey();
        }

        $media = [
            ['name' => 'screenshot.png', 'type' => 'image', 'size' => '2.4 MB', 'bytes' => 2516582, 'project' => 'YekBun_Live', 'hours' => 1, 'by' => 'Ahmad Khalil', 'c' => 'c1', 'flagged' => false],
            ['name' => 'voice_note.ogg', 'type' => 'voice', 'size' => '340 KB', 'bytes' => 348160, 'project' => 'YekBun_Live', 'hours' => 2, 'by' => 'Sara Hassan', 'c' => 'c2', 'flagged' => false],
            ['name' => 'report.pdf', 'type' => 'document', 'size' => '1.1 MB', 'bytes' => 1153434, 'project' => 'Yahala_Live', 'hours' => 3, 'by' => 'Omar Naji', 'c' => null, 'flagged' => false],
            ['name' => 'demo_video.mp4', 'type' => 'video', 'size' => '18.5 MB', 'bytes' => 19398656, 'project' => 'LogiTeam_Chat', 'hours' => 5, 'by' => 'Kerem Yildiz', 'c' => 'c3', 'flagged' => false],
            ['name' => 'logo.svg', 'type' => 'image', 'size' => '45 KB', 'bytes' => 46080, 'project' => 'Yahala_Live', 'hours' => 24, 'by' => 'Lina Farah', 'c' => null, 'flagged' => false],
            ['name' => 'meeting_rec.ogg', 'type' => 'voice', 'size' => '1.2 MB', 'bytes' => 1258291, 'project' => 'LogiTeam_Chat', 'hours' => 24, 'by' => 'Fadi Nassar', 'c' => 'c5', 'flagged' => false],
            ['name' => 'dashboard_mockup.png', 'type' => 'image', 'size' => '3.8 MB', 'bytes' => 3984588, 'project' => 'YekBun_Live', 'hours' => 48, 'by' => 'Tarek Bazzi', 'c' => null, 'flagged' => true],
            ['name' => 'api_docs.pdf', 'type' => 'document', 'size' => '890 KB', 'bytes' => 911360, 'project' => 'LogiTeam_Chat', 'hours' => 72, 'by' => 'Dina Mansour', 'c' => null, 'flagged' => false],
            ['name' => 'onboarding_video.mp4', 'type' => 'video', 'size' => '24.1 MB', 'bytes' => 25270886, 'project' => 'Yahala_Live', 'hours' => 96, 'by' => 'Nour Issa', 'c' => null, 'flagged' => false],
            ['name' => 'team_photo.jpg', 'type' => 'image', 'size' => '5.2 MB', 'bytes' => 5452595, 'project' => 'YekBun_Live', 'hours' => 120, 'by' => 'Rami Saleh', 'c' => null, 'flagged' => false],
        ];

        foreach ($media as $m) {
            $project = $projects->get($m['project']);
            if (! $project) {
                continue;
            }

            ProjectMedia::query()->create([
                'project_id' => (string) $project->getKey(),
                'name' => $m['name'],
                'type' => $m['type'],
                'size' => $m['size'],
                'size_bytes' => $m['bytes'],
                'uploaded_by' => $m['by'],
                'conversation_id' => $m['c'] ? ($conversationIds[$m['c']] ?? null) : null,
                'url' => '/placeholder.svg',
                'flagged' => $m['flagged'],
                'uploaded_at' => now()->subHours($m['hours']),
            ]);
        }

        $reports = [
            ['content' => 'Spam messages in general chat', 'description' => 'User repeatedly posting promotional links in the general chat channel.', 'type' => 'Spam', 'status' => 'pending', 'reporter' => 'Sara H.', 'reporter_ref' => 'u2', 'reported' => 'Unknown Bot', 'reported_id' => 'u99', 'project' => 'YekBun_Live', 'mins' => 10, 'c' => 'c2', 'msg' => 'msg7'],
            ['content' => 'Inappropriate profile picture', 'description' => 'User has set a profile picture that violates community guidelines.', 'type' => 'Content', 'status' => 'review', 'reporter' => 'Omar N.', 'reporter_ref' => 'u3', 'reported' => 'User_445', 'reported_id' => 'u98', 'project' => 'Yahala_Live', 'mins' => 60, 'c' => 'c4', 'msg' => 'msg12'],
            ['content' => 'Harassment in DMs', 'description' => 'A user is sending threatening and harassing messages via direct messages.', 'type' => 'Abuse', 'status' => 'pending', 'reporter' => 'Lina F.', 'reporter_ref' => 'u4', 'reported' => 'TrollUser99', 'reported_id' => 'u97', 'project' => 'Yahala_Live', 'mins' => 120, 'c' => 'c8', 'msg' => 'msg19'],
            ['content' => 'Bot spamming links', 'description' => 'Automated bot account posting phishing links in the dev updates channel.', 'type' => 'Spam', 'status' => 'resolved', 'reporter' => 'Kerem Y.', 'reporter_ref' => 'u5', 'reported' => 'SpamBot_42', 'reported_id' => 'u96', 'project' => 'LogiTeam_Chat', 'mins' => 1440, 'c' => 'c3', 'msg' => 'msg9'],
            ['content' => 'Impersonating admin', 'description' => 'User changed their display name and avatar to impersonate a system administrator.', 'type' => 'Abuse', 'status' => 'pending', 'reporter' => 'Dina M.', 'reporter_ref' => 'u6', 'reported' => 'FakeAdmin', 'reported_id' => 'u95', 'project' => 'LogiTeam_Chat', 'mins' => 240, 'c' => 'c5', 'msg' => 'msg14'],
        ];

        foreach ($reports as $r) {
            $project = $projects->get($r['project']);
            if (! $project) {
                continue;
            }

            ProjectReport::query()->create([
                'project_id' => (string) $project->getKey(),
                'content' => $r['content'],
                'description' => $r['description'],
                'type' => $r['type'],
                'status' => $r['status'],
                'reporter_name' => $r['reporter'],
                'reporter_id' => $memberIds[$r['reporter_ref']] ?? $r['reporter_ref'],
                'reported_user_name' => $r['reported'],
                'reported_user_id' => $r['reported_id'],
                'conversation_id' => $conversationIds[$r['c']] ?? null,
                'reported_message_id' => $messageIds[$r['msg']] ?? null,
                'reported_at' => now()->subMinutes($r['mins']),
            ]);
        }

        $blocked = [
            ['user_id' => 'u96', 'name' => 'SpamBot_42', 'email' => 'bot42@spam.net', 'reason' => 'Automated spam', 'duration' => 'Permanent', 'project' => 'YekBun_Live', 'at' => '2026-04-04', 'by' => 'Ahmad Khalil'],
            ['user_id' => 'u97', 'name' => 'TrollUser99', 'email' => 'troll@temp.io', 'reason' => 'Harassment', 'duration' => '30 days', 'project' => 'Yahala_Live', 'at' => '2026-04-01', 'by' => 'Omar Naji'],
            ['user_id' => 'u95', 'name' => 'FakeAccount', 'email' => 'fake@temp.io', 'reason' => 'Impersonation', 'duration' => 'Permanent', 'project' => 'LogiTeam_Chat', 'at' => '2026-03-30', 'by' => 'Kerem Yildiz'],
            ['user_id' => 'u94', 'name' => 'AbusiveUser', 'email' => 'abuse@temp.io', 'reason' => 'Repeated violations', 'duration' => '90 days', 'project' => 'YekBun_Live', 'at' => '2026-03-25', 'by' => 'Rami Saleh'],
        ];

        foreach ($blocked as $b) {
            $project = $projects->get($b['project']);
            if (! $project) {
                continue;
            }

            ProjectBlockedUser::query()->create([
                'project_id' => (string) $project->getKey(),
                'user_id' => $b['user_id'],
                'name' => $b['name'],
                'email' => $b['email'],
                'reason' => $b['reason'],
                'duration' => $b['duration'],
                'blocked_by' => $b['by'],
                'blocked_at' => Carbon::parse($b['at']),
            ]);
        }

        $events = [
            ['text' => 'User Ahmad Khalil connected', 'type' => 'success', 'secs' => 5, 'project' => 'YekBun_Live'],
            ['text' => 'Message delivered to Support Channel', 'type' => 'neutral', 'secs' => 10, 'project' => 'YekBun_Live'],
            ['text' => 'Voice message uploaded', 'type' => 'neutral', 'secs' => 30, 'project' => 'YekBun_Live'],
            ['text' => 'WebSocket reconnect for user Rami S.', 'type' => 'warning', 'secs' => 60, 'project' => 'YekBun_Live'],
            ['text' => 'Push notification sent (batch: 24)', 'type' => 'success', 'secs' => 90, 'project' => 'Yahala_Live'],
            ['text' => 'Rate limit warning: 95% threshold', 'type' => 'warning', 'secs' => 120, 'project' => 'LogiTeam_Chat'],
            ['text' => 'User Lina Farah connected', 'type' => 'success', 'secs' => 150, 'project' => 'Yahala_Live'],
            ['text' => 'File upload completed: report.pdf', 'type' => 'neutral', 'secs' => 180, 'project' => 'Yahala_Live'],
            ['text' => 'New conversation created: Bug Reports', 'type' => 'neutral', 'secs' => 300, 'project' => 'LogiTeam_Chat'],
            ['text' => 'User Dina Mansour went offline', 'type' => 'warning', 'secs' => 480, 'project' => 'LogiTeam_Chat'],
            ['text' => 'Moderation action: user blocked', 'type' => 'error', 'secs' => 600, 'project' => 'Yahala_Live'],
            ['text' => 'API key rotated for project', 'type' => 'neutral', 'secs' => 900, 'project' => 'YekBun_Live'],
        ];

        foreach ($events as $e) {
            $project = $projects->get($e['project']);
            if (! $project) {
                continue;
            }

            ProjectRealtimeEvent::query()->create([
                'project_id' => (string) $project->getKey(),
                'text' => $e['text'],
                'type' => $e['type'],
                'occurred_at' => now()->subSeconds($e['secs']),
            ]);
        }
    }
}
