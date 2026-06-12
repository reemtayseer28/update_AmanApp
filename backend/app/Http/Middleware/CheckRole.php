<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        if (!$request->user()) {
            return response(['message' => 'Unauthorized'], 401);
        }

        if (!in_array($request->user()->type, $roles)) {
            return response(['message' => 'Unauthorized. Insufficient permissions for ' . $request->user()->type], 403);
        }

        return $next($request);
    }
}
