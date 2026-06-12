<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\LostFoundController;
use App\Http\Controllers\FaqController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\AwarenessController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\NotificationController;
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// بدون login
Route::get('/faqs', [FaqController::class, 'index']);
Route::get('/awareness', [AwarenessController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);

    // البلاغات
    Route::get('/reports', [ReportController::class, 'index']);
    Route::post('/reports', [ReportController::class, 'store']);

    // ضابط أو مشرف
    Route::middleware('role:ضابط,مشرف')->group(function () {
        Route::get('/reports/all', [ReportController::class, 'allReports']);
        Route::get('/officer/reports', [ReportController::class, 'officerReports']);
        Route::put('/reports/{id}/assign', [ReportController::class, 'assignOfficer']);
        Route::put('/reports/{id}/status', [ReportController::class, 'updateStatus']);
        Route::post('/reports/{id}/reply', [ReportController::class, 'reply']);
    });

    // المفقودات
    Route::get('/categories', [LostFoundController::class, 'getCategories']);
    Route::post('/lost-found', [LostFoundController::class, 'store']);

    // مشرف فقط
    Route::middleware('role:مشرف')->group(function () {
        // FAQ
        Route::get('/admin/faqs', [FaqController::class, 'adminIndex']);
        Route::post('/admin/faqs', [FaqController::class, 'store']);
        Route::put('/admin/faqs/{id}', [FaqController::class, 'update']);
        Route::delete('/admin/faqs/{id}', [FaqController::class, 'destroy']);

        // الفئات
        Route::post('/admin/categories', [LostFoundController::class, 'storeCategory']);
        Route::put('/admin/categories/{id}', [LostFoundController::class, 'updateCategory']);
        Route::delete('/admin/categories/{id}', [LostFoundController::class, 'deleteCategory']);

        // المستخدمين
        Route::get('/admin/users', [UserController::class, 'index']);
        Route::post('/admin/users', [UserController::class, 'store']);
        Route::put('/admin/users/{id}', [UserController::class, 'update']);
        Route::delete('/admin/users/{id}', [UserController::class, 'destroy']);

        // المحتوى التوعوي
        Route::get('/admin/awareness', [AwarenessController::class, 'adminIndex']);
        Route::post('/admin/awareness', [AwarenessController::class, 'store']);
        Route::put('/admin/awareness/{id}', [AwarenessController::class, 'update']);
        Route::delete('/admin/awareness/{id}', [AwarenessController::class, 'destroy']);
    });

    Route::post('/save-push-token', [UserController::class, 'savePushToken']);
    Route::get('/awareness/children', [AwarenessController::class, 'children']);
    
    // الإشعارات
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
});

