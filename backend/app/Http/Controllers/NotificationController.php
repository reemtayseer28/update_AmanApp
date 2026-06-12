<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    // جلب إشعارات المواطن
    public function index()
    {
        $notifications = Notification::where('user_id', auth()->id())
            ->latest()
            ->get();

        return response(['notifications' => $notifications], 200);
    }

    // تعليم الإشعار كمقروء
    public function markAsRead($id)
    {
        $notification = Notification::where('user_id', auth()->id())
            ->findOrFail($id);

        $notification->update(['is_read' => true]);

        return response(['message' => 'تم التعليم كمقروء'], 200);
    }

    // تعليم كل الإشعارات كمقروءة
    public function markAllAsRead()
    {
        Notification::where('user_id', auth()->id())
            ->update(['is_read' => true]);

        return response(['message' => 'تم التعليم كمقروء'], 200);
    }
}