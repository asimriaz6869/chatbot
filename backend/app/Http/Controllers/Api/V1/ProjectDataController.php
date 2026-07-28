<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\ProjectBlockedUser;
use App\Models\ProjectConversation;
use App\Models\ProjectMedia;
use App\Models\ProjectMember;
use App\Models\ProjectMessage;
use App\Models\ProjectRealtimeEvent;
use App\Models\ProjectReport;
use App\Models\User;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectDataController extends Controller
{
    public function users(Request $request, string $projectId): JsonResponse
    {
        if (! $this->findOwnedProject($request, $projectId)) {
            return ApiResponse::error('Project not found.', 404);
        }

        $items = ProjectMember::query()
            ->where('project_id', $projectId)
            ->orderBy('name')
            ->get()
            ->map(fn (ProjectMember $m) => $this->mapMember($m));

        return ApiResponse::success(['items' => $items]);
    }

    public function conversations(Request $request, string $projectId): JsonResponse
    {
        if (! $this->findOwnedProject($request, $projectId)) {
            return ApiResponse::error('Project not found.', 404);
        }

        $items = ProjectConversation::query()
            ->where('project_id', $projectId)
            ->orderByDesc('last_activity_at')
            ->get()
            ->map(fn (ProjectConversation $c) => $this->mapConversation($c));

        return ApiResponse::success(['items' => $items]);
    }

    public function showConversation(Request $request, string $projectId, string $conversationId): JsonResponse
    {
        if (! $this->findOwnedProject($request, $projectId)) {
            return ApiResponse::error('Project not found.', 404);
        }

        $conversation = ProjectConversation::query()
            ->where('project_id', $projectId)
            ->find($conversationId);

        if (! $conversation) {
            return ApiResponse::error('Conversation not found.', 404);
        }

        return ApiResponse::success([
            'conversation' => $this->mapConversation($conversation),
        ]);
    }

    public function messages(Request $request, string $projectId, string $conversationId): JsonResponse
    {
        if (! $this->findOwnedProject($request, $projectId)) {
            return ApiResponse::error('Project not found.', 404);
        }

        $exists = ProjectConversation::query()
            ->where('project_id', $projectId)
            ->whereKey($conversationId)
            ->exists();

        if (! $exists) {
            return ApiResponse::error('Conversation not found.', 404);
        }

        $items = ProjectMessage::query()
            ->where('project_id', $projectId)
            ->where('conversation_id', $conversationId)
            ->orderBy('sent_at')
            ->get()
            ->map(fn (ProjectMessage $m) => $this->mapMessage($m));

        return ApiResponse::success(['items' => $items]);
    }

    public function media(Request $request, string $projectId): JsonResponse
    {
        if (! $this->findOwnedProject($request, $projectId)) {
            return ApiResponse::error('Project not found.', 404);
        }

        $items = ProjectMedia::query()
            ->where('project_id', $projectId)
            ->orderByDesc('uploaded_at')
            ->get()
            ->map(fn (ProjectMedia $m) => $this->mapMedia($m));

        return ApiResponse::success(['items' => $items]);
    }

    public function reports(Request $request, string $projectId): JsonResponse
    {
        if (! $this->findOwnedProject($request, $projectId)) {
            return ApiResponse::error('Project not found.', 404);
        }

        $items = ProjectReport::query()
            ->where('project_id', $projectId)
            ->orderByDesc('reported_at')
            ->get()
            ->map(fn (ProjectReport $r) => $this->mapReport($r));

        return ApiResponse::success(['items' => $items]);
    }

    public function blockedUsers(Request $request, string $projectId): JsonResponse
    {
        if (! $this->findOwnedProject($request, $projectId)) {
            return ApiResponse::error('Project not found.', 404);
        }

        $items = ProjectBlockedUser::query()
            ->where('project_id', $projectId)
            ->orderByDesc('blocked_at')
            ->get()
            ->map(fn (ProjectBlockedUser $b) => $this->mapBlocked($b));

        return ApiResponse::success(['items' => $items]);
    }

    public function realtimeEvents(Request $request, string $projectId): JsonResponse
    {
        if (! $this->findOwnedProject($request, $projectId)) {
            return ApiResponse::error('Project not found.', 404);
        }

        $items = ProjectRealtimeEvent::query()
            ->where('project_id', $projectId)
            ->orderByDesc('occurred_at')
            ->limit(50)
            ->get()
            ->map(fn (ProjectRealtimeEvent $e) => $this->mapRealtime($e));

        return ApiResponse::success(['items' => $items]);
    }

    private function findOwnedProject(Request $request, string $projectId): ?Project
    {
        /** @var User $user */
        $user = $request->user();

        $project = Project::query()->find($projectId);

        if (! $project) {
            return null;
        }

        if ((string) $project->user_id !== (string) $user->getKey()) {
            return null;
        }

        return $project;
    }

    /**
     * @return array<string, mixed>
     */
    private function mapMember(ProjectMember $m): array
    {
        return [
            'id' => (string) $m->getKey(),
            'name' => $m->name,
            'email' => $m->email,
            'status' => $m->status,
            'role' => $m->role,
            'avatar' => $m->avatar,
            'joined_at' => $m->joined_at?->toDateString() ?? $m->joined_at,
            'last_active' => $m->last_active,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapConversation(ProjectConversation $c): array
    {
        return [
            'id' => (string) $c->getKey(),
            'title' => $c->title,
            'last_msg' => $c->last_msg,
            'participants' => $c->participant_ids ?: [],
            'participant_count' => (int) $c->participant_count,
            'status' => $c->status,
            'unread' => (int) $c->unread,
            'type' => $c->type,
            'time' => $c->last_activity_at?->diffForHumans() ?? '',
            'last_activity_at' => $c->last_activity_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapMessage(ProjectMessage $m): array
    {
        return [
            'id' => (string) $m->getKey(),
            'conversation_id' => $m->conversation_id,
            'sender_id' => $m->sender_id,
            'sender_name' => $m->sender_name,
            'sender_avatar' => $m->sender_avatar,
            'content' => $m->content,
            'type' => $m->type,
            'media_url' => $m->media_url,
            'timestamp' => $m->sent_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapMedia(ProjectMedia $m): array
    {
        return [
            'id' => (string) $m->getKey(),
            'name' => $m->name,
            'type' => $m->type,
            'size' => $m->size,
            'size_bytes' => (int) $m->size_bytes,
            'uploaded' => $m->uploaded_at?->diffForHumans() ?? '',
            'uploaded_by' => $m->uploaded_by,
            'conversation_id' => $m->conversation_id,
            'url' => $m->url,
            'flagged' => (bool) $m->flagged,
            'uploaded_at' => $m->uploaded_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapReport(ProjectReport $r): array
    {
        return [
            'id' => (string) $r->getKey(),
            'content' => $r->content,
            'description' => $r->description,
            'type' => $r->type,
            'status' => $r->status,
            'reporter' => $r->reporter_name,
            'reporter_id' => $r->reporter_id,
            'reported_user' => $r->reported_user_name,
            'reported_user_id' => $r->reported_user_id,
            'conversation_id' => $r->conversation_id,
            'reported_message_id' => $r->reported_message_id,
            'time' => $r->reported_at?->diffForHumans() ?? '',
            'created_at' => $r->reported_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapBlocked(ProjectBlockedUser $b): array
    {
        return [
            'id' => (string) $b->getKey(),
            'user_id' => $b->user_id,
            'name' => $b->name,
            'email' => $b->email,
            'reason' => $b->reason,
            'duration' => $b->duration,
            'blocked_by' => $b->blocked_by,
            'blocked_at' => $b->blocked_at?->toDateString() ?? $b->blocked_at,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapRealtime(ProjectRealtimeEvent $e): array
    {
        return [
            'id' => (string) $e->getKey(),
            'text' => $e->text,
            'type' => $e->type,
            'time' => $e->occurred_at?->diffForHumans() ?? '',
            'occurred_at' => $e->occurred_at?->toIso8601String(),
        ];
    }
}
