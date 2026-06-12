<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        \Log::info('Registration attempt: ', $request->all());

        try {
            $fields = $request->validate([
                'name' => 'required|string',
                'username' => 'required|string|unique:users,username',
                'email' => 'required|string|unique:users,email',
                'phone' => 'nullable|string',
                'password' => 'required|string|confirmed',
                'rank' => 'nullable|string',
                'address' => 'nullable|string',
            ]);

            // Force type to 'مواطن' for public registrations to prevent role escalation
            $user = User::create([
                'name' => $fields['name'],
                'username' => $fields['username'],
                'email' => $fields['email'],
                'phone' => $fields['phone'],
                'type' => 'مواطن', 
                'password' => Hash::make($fields['password']),
                'rank' => $fields['rank'] ?? null,
                'address' => $fields['address'] ?? null,
            ]);

            \Log::info('User created: ' . $user->username);
            
            $token = $user->createToken('auth_token')->plainTextToken;
            
            return response([
                'user' => $user,
                'token' => $token,
                'message' => 'User created successfully'
            ], 201);
        } catch (\Exception $e) {
            \Log::error('Registration error: ' . $e->getMessage());
            return response([
                'message' => $e->getMessage()
            ], 422);
        }
    }

    public function login(Request $request)
    {
        \Log::info('Login attempt payload: ', $request->all());
        
        $fields = $request->validate([
            'username' => 'required|string',
            'password' => 'required|string'
        ]);

        $user = User::where('username', $fields['username'])->first();

        if (!$user || !Hash::check($fields['password'], $user->password)) {
            return response([
                'message' => 'اسم المستخدم أو كلمة المرور غير صحيحة'
            ], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;
        
        return response([
            'user' => $user,
            'token' => $token,
            'message' => 'Logged in successfully'
        ], 200);
    }

    public function logout(Request $request)
    {
        // Revoke the token that was used to authenticate the current request
        $request->user()->currentAccessToken()->delete();
        return response(['message' => 'Logged out successfully']);
    }
}

