<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreProjectRequest;
use App\Http\Requests\Api\V1\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use App\Models\User;
use App\Services\ActivityLogger;
use App\Support\ApiResponse;
use App\Support\ProjectDefaults;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function __construct(
        private readonly ActivityLogger $activityLogger,
    ) {}

    /**
     * List projects for the authenticated admin.
     */
    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $projects = Project::query()
            ->where('user_id', (string) $user->getKey())
            ->orderByDesc('created_at')
            ->get();

        return ApiResponse::success([
            'items' => ProjectResource::collection($projects),
        ]);
    }

    /**
     * Create a project.
     */
    public function store(StoreProjectRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $name = $request->string('name')->trim()->toString();
        $slug = ProjectDefaults::slugify($name);
        $modules = array_values($request->input('modules', []));

        $project = Project::query()->create([
            'user_id' => (string) $user->getKey(),
            'slug' => $slug,
            'name' => $name,
            'platform' => $request->string('platform')->toString(),
            'platform_type' => 'Communication',
            'environment' => $request->string('environment')->toString(),
            'auth_mode' => $request->string('auth_mode')->toString(),
            'app_id' => ProjectDefaults::generateAppId(),
            'primary_secret' => ProjectDefaults::generateSecret(),
            'secondary_secret' => null,
            'api_base_url' => "https://api.loconet.com/v1/projects/{$slug}",
            'socket_url' => "wss://realtime.loconet.com/socket/{$slug}",
            'token_endpoint' => "https://api.loconet.com/v1/projects/{$slug}/auth/token",
            'webhook_url' => null,
            'allowed_origins' => [],
            'modules' => $modules,
            'features' => ProjectDefaults::featuresForModules($modules),
            'permissions' => ProjectDefaults::permissions(),
            'archived' => false,
            'status' => 'active',
        ]);

        $this->activityLogger->log($user, "Created project {$project->name}", 'settings', [
            'project_id' => (string) $project->getKey(),
        ]);

        return ApiResponse::success([
            'project' => new ProjectResource($project),
        ], 'Project created successfully.', 201);
    }

    /**
     * Show a single project.
     */
    public function show(Request $request, string $projectId): JsonResponse
    {
        $project = $this->findOwnedProject($request, $projectId);

        if (! $project) {
            return ApiResponse::error('Project not found.', 404);
        }

        return ApiResponse::success([
            'project' => new ProjectResource($project),
        ]);
    }

    /**
     * Update project fields.
     */
    public function update(UpdateProjectRequest $request, string $projectId): JsonResponse
    {
        $project = $this->findOwnedProject($request, $projectId);

        if (! $project) {
            return ApiResponse::error('Project not found.', 404);
        }

        /** @var User $user */
        $user = $request->user();

        $data = $request->validated();

        if (isset($data['name'])) {
            $data['name'] = trim($data['name']);
            $data['slug'] = ProjectDefaults::slugify($data['name']);
            $data['api_base_url'] = "https://api.loconet.com/v1/projects/{$data['slug']}";
            $data['socket_url'] = "wss://realtime.loconet.com/socket/{$data['slug']}";
            $data['token_endpoint'] = "https://api.loconet.com/v1/projects/{$data['slug']}/auth/token";
        }

        $project->fill($data);
        $project->save();

        $this->activityLogger->log($user, "Updated project {$project->name}", 'settings', [
            'project_id' => (string) $project->getKey(),
        ]);

        return ApiResponse::success([
            'project' => new ProjectResource($project->fresh()),
        ], 'Project updated successfully.');
    }

    /**
     * Delete a project.
     */
    public function destroy(Request $request, string $projectId): JsonResponse
    {
        $project = $this->findOwnedProject($request, $projectId);

        if (! $project) {
            return ApiResponse::error('Project not found.', 404);
        }

        /** @var User $user */
        $user = $request->user();
        $name = $project->name;

        $project->delete();

        $this->activityLogger->log($user, "Deleted project {$name}", 'settings', [
            'project_id' => $projectId,
        ]);

        return ApiResponse::success(null, 'Project deleted successfully.');
    }

    /**
     * Toggle a feature enabled/disabled.
     */
    public function toggleFeature(Request $request, string $projectId, string $featureId): JsonResponse
    {
        $project = $this->findOwnedProject($request, $projectId);

        if (! $project) {
            return ApiResponse::error('Project not found.', 404);
        }

        $features = is_array($project->features) ? $project->features : [];
        $found = false;

        foreach ($features as &$feature) {
            if (($feature['id'] ?? null) !== $featureId) {
                continue;
            }

            $found = true;

            if (($feature['status'] ?? '') === 'coming_soon') {
                return ApiResponse::error('This feature is coming soon and cannot be toggled.', 422);
            }

            $feature['status'] = ($feature['status'] ?? '') === 'enabled' ? 'disabled' : 'enabled';
            break;
        }
        unset($feature);

        if (! $found) {
            return ApiResponse::error('Feature not found.', 404);
        }

        $project->features = $features;
        $project->save();

        return ApiResponse::success([
            'project' => new ProjectResource($project->fresh()),
        ], 'Feature updated successfully.');
    }

    /**
     * Toggle a permission on/off.
     */
    public function togglePermission(Request $request, string $projectId, string $permissionId): JsonResponse
    {
        $project = $this->findOwnedProject($request, $projectId);

        if (! $project) {
            return ApiResponse::error('Project not found.', 404);
        }

        $permissions = is_array($project->permissions) ? $project->permissions : [];
        $found = false;

        foreach ($permissions as &$permission) {
            if (($permission['id'] ?? null) !== $permissionId) {
                continue;
            }

            $found = true;
            $permission['enabled'] = ! (bool) ($permission['enabled'] ?? false);
            break;
        }
        unset($permission);

        if (! $found) {
            return ApiResponse::error('Permission not found.', 404);
        }

        $project->permissions = $permissions;
        $project->save();

        return ApiResponse::success([
            'project' => new ProjectResource($project->fresh()),
        ], 'Permission updated successfully.');
    }

    /**
     * Rotate primary secret.
     */
    public function rotatePrimarySecret(Request $request, string $projectId): JsonResponse
    {
        $project = $this->findOwnedProject($request, $projectId);

        if (! $project) {
            return ApiResponse::error('Project not found.', 404);
        }

        /** @var User $user */
        $user = $request->user();

        $project->primary_secret = ProjectDefaults::generateSecret();
        $project->save();

        $this->activityLogger->log($user, "Rotated primary secret for {$project->name}", 'settings', [
            'project_id' => (string) $project->getKey(),
        ]);

        return ApiResponse::success([
            'project' => new ProjectResource($project->fresh()),
        ], 'Primary certificate rotated successfully.');
    }

    /**
     * Generate or rotate secondary secret.
     */
    public function generateSecondarySecret(Request $request, string $projectId): JsonResponse
    {
        $project = $this->findOwnedProject($request, $projectId);

        if (! $project) {
            return ApiResponse::error('Project not found.', 404);
        }

        /** @var User $user */
        $user = $request->user();

        $project->secondary_secret = ProjectDefaults::generateSecret();
        $project->save();

        $this->activityLogger->log($user, "Generated secondary secret for {$project->name}", 'settings', [
            'project_id' => (string) $project->getKey(),
        ]);

        return ApiResponse::success([
            'project' => new ProjectResource($project->fresh()),
        ], 'Secondary certificate generated successfully.');
    }

    /**
     * Generate a short-lived temp access token for the project.
     */
    public function generateTempToken(Request $request, string $projectId): JsonResponse
    {
        $project = $this->findOwnedProject($request, $projectId);

        if (! $project) {
            return ApiResponse::error('Project not found.', 404);
        }

        /** @var User $user */
        $user = $request->user();

        $token = 'tok_'.bin2hex(random_bytes(16));
        $expiresAt = now()->addHours(12);

        $tokens = is_array($project->temp_tokens) ? $project->temp_tokens : [];
        $tokens[] = [
            'token' => $token,
            'expires_at' => $expiresAt->toIso8601String(),
            'created_by' => (string) $user->getKey(),
        ];
        $project->temp_tokens = array_slice($tokens, -20);
        $project->save();

        $this->activityLogger->log($user, "Generated temp token for {$project->name}", 'settings', [
            'project_id' => (string) $project->getKey(),
        ]);

        return ApiResponse::success([
            'token' => $token,
            'token_type' => 'Bearer',
            'expires_at' => $expiresAt->toIso8601String(),
        ], 'Temporary token generated successfully.');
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
}
