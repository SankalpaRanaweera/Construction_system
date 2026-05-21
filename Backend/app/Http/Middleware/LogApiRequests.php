<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class LogApiRequests
{
    public function handle(Request $request, Closure $next)
    {
        Log::info('API REQUEST', [
            'path' => $request->path(),
            'method' => $request->method(),
            'url' => $request->fullUrl(),
            'is_api' => $request->is('api/*'),
            'has_authorization' => $request->hasHeader('Authorization'),
            'csrf_header' => $request->header('X-CSRF-TOKEN') ? 'present' : 'missing',
            'cookies' => [
                'session' => $request->cookie(config('session.cookie')),
                'xsrf_token' => $request->cookie('XSRF-TOKEN'),
            ],
        ]);

        if ($request->is('api/login')) {
            Log::info('API LOGIN PRECHECK', [
                'has_csrf_header' => $request->hasHeader('X-CSRF-TOKEN'),
                'has_csrf_cookie' => $request->cookie('XSRF-TOKEN') !== null,
            ]);
        }

        return $next($request);
    }
}
