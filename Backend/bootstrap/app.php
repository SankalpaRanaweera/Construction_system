<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {

        $middleware->alias([
            'role' => \App\Http\Middleware\RoleMiddleware::class,
        ]);

        // Log all API requests to diagnose CSRF / auth issues before they reach controllers.
        $middleware->api(prepend: [
            \App\Http\Middleware\LogApiRequests::class,
        ]);

        // Do not globally apply EnsureFrontendRequestsAreStateful to every API route.
        // This middleware enforces CSRF for stateful SPA cookie auth and can block
        // token-based endpoints such as api/login with a 419 mismatch.
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
