<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\ProjectController;
use App\Http\Controllers\Api\V1\ProjectDataController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::prefix('auth')->group(function (): void {
        Route::post('login', [AuthController::class, 'login'])
            ->middleware('throttle:login');

        Route::middleware('auth:sanctum')->group(function (): void {
            Route::get('me', [AuthController::class, 'me']);
            Route::post('logout', [AuthController::class, 'logout']);
            Route::post('logout-all', [AuthController::class, 'logoutAll']);
        });
    });

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('profile', [ProfileController::class, 'show']);
        Route::put('profile', [ProfileController::class, 'update']);
        Route::post('profile/avatar', [ProfileController::class, 'uploadAvatar']);
        Route::delete('profile/avatar', [ProfileController::class, 'deleteAvatar']);
        Route::put('profile/password', [ProfileController::class, 'changePassword']);
        Route::get('profile/login-history', [ProfileController::class, 'loginHistory']);
        Route::get('profile/activity', [ProfileController::class, 'activityLog']);
        Route::get('profile/sessions', [ProfileController::class, 'sessions']);
        Route::put('profile/session-settings', [ProfileController::class, 'updateSessionSettings']);
        Route::delete('profile/sessions/{tokenId}', [ProfileController::class, 'revokeSession']);
        Route::get('profile/notification-preferences', [ProfileController::class, 'notificationPreferences']);
        Route::put('profile/notification-preferences', [ProfileController::class, 'updateNotificationPreferences']);
        Route::get('profile/lock-screen-preferences', [ProfileController::class, 'lockScreenPreferences']);
        Route::put('profile/lock-screen-preferences', [ProfileController::class, 'updateLockScreenPreferences']);
        Route::get('profile/privacy-preferences', [ProfileController::class, 'privacyPreferences']);
        Route::put('profile/privacy-preferences', [ProfileController::class, 'updatePrivacyPreferences']);

        Route::get('projects', [ProjectController::class, 'index']);
        Route::post('projects', [ProjectController::class, 'store']);
        Route::get('projects/{projectId}', [ProjectController::class, 'show']);
        Route::put('projects/{projectId}', [ProjectController::class, 'update']);
        Route::delete('projects/{projectId}', [ProjectController::class, 'destroy']);
        Route::post('projects/{projectId}/features/{featureId}/toggle', [ProjectController::class, 'toggleFeature']);
        Route::post('projects/{projectId}/permissions/{permissionId}/toggle', [ProjectController::class, 'togglePermission']);
        Route::post('projects/{projectId}/rotate-primary-secret', [ProjectController::class, 'rotatePrimarySecret']);
        Route::post('projects/{projectId}/generate-secondary-secret', [ProjectController::class, 'generateSecondarySecret']);
        Route::post('projects/{projectId}/temp-token', [ProjectController::class, 'generateTempToken']);

        Route::get('projects/{projectId}/users', [ProjectDataController::class, 'users']);
        Route::get('projects/{projectId}/conversations', [ProjectDataController::class, 'conversations']);
        Route::get('projects/{projectId}/conversations/{conversationId}', [ProjectDataController::class, 'showConversation']);
        Route::get('projects/{projectId}/conversations/{conversationId}/messages', [ProjectDataController::class, 'messages']);
        Route::get('projects/{projectId}/media', [ProjectDataController::class, 'media']);
        Route::get('projects/{projectId}/reports', [ProjectDataController::class, 'reports']);
        Route::get('projects/{projectId}/blocked-users', [ProjectDataController::class, 'blockedUsers']);
        Route::get('projects/{projectId}/realtime-events', [ProjectDataController::class, 'realtimeEvents']);
    });
});
