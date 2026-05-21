<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        // Debug log - if you see this in logs, request reached controller
        Log::info('LOGIN ATTEMPT', [
            'email'       => $request->email,
            'ip'          => $request->ip(),
            'method'      => $request->method(),
            'url'         => $request->fullUrl(),
            'middleware'  => $request->route()?->middleware(),
            'has_token'   => $request->hasHeader('Authorization'),
            'content_type'=> $request->header('Content-Type'),
        ]);

        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        if (!Auth::attempt($request->only('email', 'password'))) {
            Log::warning('LOGIN FAILED - wrong credentials', ['email' => $request->email]);

            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $user  = Auth::user();
        $token = $user->createToken('buildtrack-token')->plainTextToken;

        Log::info('LOGIN SUCCESS', [
            'user_id' => $user->id,
            'role'    => $user->role,
        ]);

        return response()->json([
            'user' => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
                'role'  => $user->role,
            ],
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        Log::info('LOGOUT', ['user_id' => $request->user()?->id]);
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }

    public function me(Request $request)
    {
        return response()->json([
            'id'    => $request->user()->id,
            'name'  => $request->user()->name,
            'email' => $request->user()->email,
            'role'  => $request->user()->role,
        ]);
    }
}