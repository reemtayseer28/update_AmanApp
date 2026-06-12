<?php

namespace App\Http\Controllers;

use App\Models\Report;
use App\Models\User;
use Illuminate\Http\Request;
use App\Helpers\PushNotification;

class ReportController extends Controller
{
    // المواطن — بلاغاته هو بس
    public function index()
    {
        $reports = Report::where('user_id', auth()->id())->latest()->get();
        return response(['reports' => $reports], 200);
    }

    // المواطن — تقديم بلاغ جديد
    public function store(Request $request)
    {
        $fields = $request->validate([
            'type' => 'required|string',
            'title' => 'required|string',
            'description' => 'required|string',
            'location' => 'required|string',
            'priority' => 'required|string',
            'extra_data' => 'nullable|string',
            'images.*' => 'nullable|image|max:5120',
        ]);

        $imagePaths = [];
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $path = $image->store('reports', 'public');
                $imagePaths[] = $path;
            }
        }

        $report = Report::create([
            'user_id' => auth()->id(),
            'type' => $fields['type'],
            'title' => $fields['title'],
            'description' => $fields['description'],
            'location' => $fields['location'],
            'priority' => $fields['priority'],
            'status' => 'قيد المراجعة',
            'extra_data' => $fields['extra_data'] ? json_decode($fields['extra_data'], true) : [],
            'images' => $imagePaths,
        ]);

        // إشعار للمشرفين
        $admins = User::where('type', 'مشرف')->get();
        foreach ($admins as $admin) {
            PushNotification::send(
                $admin->push_token,
                'بلاغ جديد',
                'تم تقديم بلاغ جديد: ' . $report->title,
                $admin->id
            );
        }

        return response(['report' => $report, 'message' => 'تم تقديم البلاغ بنجاح'], 201);
    }

    // ضابط/مشرف — كل البلاغات
    public function allReports()
    {
        $reports = Report::with('user')->latest()->get();
        return response(['reports' => $reports], 200);
    }

    public function officerReports(Request $request)
    {
        $reports = Report::where('officer_id', $request->user()->id)->latest()->get();
        return response()->json(['reports' => $reports], 200);
    }

    // تعيين ضابط للبلاغ
    public function assignOfficer(Request $request, $id)
    {
        $report = Report::findOrFail($id);
        $report->officer_id = $request->officer_id;
        $report->status = 'تم التحويل';
        $report->save();

        // إشعار للضابط
        $officer = User::findOrFail($request->officer_id);
        PushNotification::send(
            $officer->push_token,
            'تم تعيينك على بلاغ',
            'تم تعيينك للتعامل مع بلاغ: ' . $report->title,
            $officer->id
        );

        return response()->json(['report' => $report, 'message' => 'تم تعيين الضابط'], 200);
    }

    // تحديث حالة البلاغ
    public function updateStatus(Request $request, $id)
    {
        $user = auth()->user();

        $fields = $request->validate([
            'status' => 'required|string|in:قيد المراجعة,قيد المعالجة,تم الحل,مغلق,مرفوض,ناقص معلومات',
        ]);

        $report = Report::findOrFail($id);

        if ($user->type === 'ضابط' && $report->officer_id !== $user->id) {
            return response(['message' => 'غير مصرح لك بتعديل هذا البلاغ'], 403);
        }

        $report->update(['status' => $fields['status']]);

        // إشعار للمواطن
        $citizen = $report->user;
        PushNotification::send(
            $citizen->push_token,
            'تحديث حالة بلاغك',
            'تم تغيير حالة بلاغ "' . $report->title . '" إلى: ' . $fields['status'],
            $citizen->id
        );

        return response(['report' => $report, 'message' => 'تم تحديث الحالة'], 200);
    }

    // الرد على بلاغ
    public function reply(Request $request, $id)
    {
        $user = auth()->user();

        $fields = $request->validate([
            'reply' => 'required|string',
        ]);

        $report = Report::findOrFail($id);

        if ($user->type === 'ضابط' && $report->officer_id !== $user->id) {
            return response(['message' => 'غير مصرح لك بالرد على هذا البلاغ'], 403);
        }

        $report->update(['reply' => $fields['reply']]);

        // إشعار للمواطن
        $citizen = $report->user;
        PushNotification::send(
            $citizen->push_token,
            'رد جديد على بلاغك',
            'الضابط رد على بلاغ "' . $report->title . '"',
            $citizen->id
        );

        return response(['report' => $report, 'message' => 'تم إرسال الرد'], 200);
    }
}