<?php

namespace App\Http\Controllers;

use App\Models\Faq;
use Illuminate\Http\Request;

class FaqController extends Controller
{
    // جلب كل الأسئلة (للمواطن)
    public function index()
    {
        $faqs = Faq::where('is_active', true)->orderBy('order')->get();
        return response(['faqs' => $faqs], 200);
    }

    // إضافة سؤال (مشرف)
    public function store(Request $request)
    {
        $fields = $request->validate([
            'question' => 'required|string',
            'answer' => 'required|string',
            'order' => 'nullable|integer',
        ]);

        $faq = Faq::create($fields);
        return response(['faq' => $faq, 'message' => 'تم إضافة السؤال'], 201);
    }

    // تعديل سؤال (مشرف)
    public function update(Request $request, $id)
    {
        $faq = Faq::findOrFail($id);
        $faq->update($request->all());
        return response(['faq' => $faq, 'message' => 'تم التعديل'], 200);
    }

    // حذف سؤال (مشرف)
    public function destroy($id)
    {
        Faq::findOrFail($id)->delete();
        return response(['message' => 'تم الحذف'], 200);
    }


    // جلب كل الأسئلة للمشرف (مع غير النشطة)
    public function adminIndex()
    {
        $faqs = Faq::orderBy('order')->get();
        return response(['faqs' => $faqs], 200);
    }
}