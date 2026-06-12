<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        $users = User::orderBy('created_at', 'desc')->get();
        return response(['users' => $users], 200);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:users',
            'email' => 'nullable|email|max:255|unique:users',
            'password' => 'required|string|min:4',
            'type' => 'required|in:مواطن,ضابط,مشرف',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'username' => $validated['username'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'type' => $validated['type'],
        ]);

        return response(['user' => $user, 'message' => 'تم إنشاء المستخدم بنجاح'], 201);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $user->update(['type' => $request->type]);
        return response(['user' => $user, 'message' => 'تم تحديث المستخدم'], 200);
    }

    public function destroy($id)
    {
        if (auth()->id() == $id) {
            return response(['message' => 'لا يمكنك حذف حسابك'], 403);
        }

        User::findOrFail($id)->delete();
        return response(['message' => 'تم حذف المستخدم'], 200);
    }

    public function savePushToken(Request $request)
{
    $request->user()->update(['push_token' => $request->push_token]);
    return response(['message' => 'تم حفظ التوكن'], 200);
}
}