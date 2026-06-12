<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function show()
    {
        return response(['user' => auth()->user()], 200);
    }

    public function update(Request $request)
    {
        $user = auth()->user();

        $fields = $request->validate([
            'name' => 'sometimes|string',
            'phone' => 'sometimes|nullable|string',
            'address' => 'sometimes|nullable|string',
            'rank' => 'sometimes|nullable|string',
        ]);

        $user->update($fields);
        return response(['user' => $user, 'message' => 'تم التحديث'], 200);
    }
}