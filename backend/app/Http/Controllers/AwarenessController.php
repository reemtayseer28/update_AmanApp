<?php

namespace App\Http\Controllers;

use App\Models\Awareness;
use Illuminate\Http\Request;

class AwarenessController extends Controller
{
    // للمواطن العام
public function index()
{
    $items = Awareness::where('is_active', true)
        ->where('audience', 'all')
        ->latest()->get();
    return response(['items' => $items], 200);
}

// للأطفال
public function children()
{
    $items = Awareness::where('is_active', true)
        ->where('audience', 'children')
        ->latest()->get();
    return response(['items' => $items], 200);
}
    // للمشرف
    public function adminIndex()
    {
        $items = Awareness::latest()->get();
        return response(['items' => $items], 200);
    }

    public function store(Request $request)
    {
       $fields = $request->validate([
            'title' => 'required|string',
            'content' => 'required|string',
            'type' => 'required|in:article,video,tip',
            'url' => 'nullable|string',
            'is_active' => 'boolean',
            'audience' => 'required|in:all,children',
        ]);

        $item = Awareness::create($fields);
        return response(['item' => $item, 'message' => 'تم الإضافة'], 201);
    }

    public function update(Request $request, $id)
    {
        $item = Awareness::findOrFail($id);
        $item->update($request->all());
        return response(['item' => $item, 'message' => 'تم التعديل'], 200);
    }

    public function destroy($id)
    {
        Awareness::findOrFail($id)->delete();
        return response(['message' => 'تم الحذف'], 200);
    }
}