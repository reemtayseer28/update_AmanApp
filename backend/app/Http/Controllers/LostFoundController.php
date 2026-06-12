<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class LostFoundController extends Controller
{
    public function getCategories()
    {
        $categories = \App\Models\ItemCategory::all();
        return response(['categories' => $categories], 200);
    }

    public function store(Request $request)
    {
        $fields = $request->validate([
            'category_id' => 'required|exists:item_categories,id',
            'type' => 'required|string|in:فقدت,وجدت',
            'location' => 'required|string',
            'dynamic_data' => 'nullable|array',
        ]);

        $item = \App\Models\LostFoundItem::create([
            'user_id' => auth()->id(),
            'category_id' => $fields['category_id'],
            'type' => $fields['type'],
            'location' => $fields['location'],
            'dynamic_data' => $fields['dynamic_data'] ?? [],
            'status' => 'قيد المراجعة',
        ]);

        return response(['item' => $item, 'message' => 'تم تسجيل المفقود بنجاح'], 201);
    }

    // --- Admin Dashboard Methods ---

    public function storeCategory(Request $request)
    {
        $fields = $request->validate([
            'name' => 'required|string',
            'icon' => 'required|string',
            'fields' => 'nullable|array'
        ]);

        $category = \App\Models\ItemCategory::create($fields);
        return response(['category' => $category, 'message' => 'تم إضافة الفئة بنجاح'], 201);
    }

    public function updateCategory(Request $request, $id)
    {
        $category = \App\Models\ItemCategory::findOrFail($id);

        $fields = $request->validate([
            'name' => 'required|string',
            'icon' => 'required|string',
            'fields' => 'nullable|array'
        ]);

        $category->update($fields);
        return response(['category' => $category, 'message' => 'تم تحديث الفئة بنجاح'], 200);
    }

    public function deleteCategory($id)
    {
        $category = \App\Models\ItemCategory::findOrFail($id);
        $category->delete();

        return response(['message' => 'تم حذف الفئة بنجاح'], 200);
    }
}

