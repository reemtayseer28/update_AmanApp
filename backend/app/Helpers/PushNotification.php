<?php

namespace App\Helpers;

use Illuminate\Support\Facades\Http;
use App\Models\Notification;

class PushNotification
{
    public static function send($pushToken, $title, $body, $userId = null)
    {
        // احفظ في الداتابيز
        if ($userId) {
            Notification::create([
                'user_id' => $userId,
                'title'   => $title,
                'body'    => $body,
                'is_read' => false,
            ]);
        }

        // ارسل Push Notification
        if (!$pushToken) return;

        Http::post('https://exp.host/--/api/v2/push/send', [
            'to'    => $pushToken,
            'title' => $title,
            'body'  => $body,
            'sound' => 'default',
        ]);
    }
}