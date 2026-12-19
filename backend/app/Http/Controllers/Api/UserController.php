<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::query()
            ->select(['id', 'name', 'username', 'phone', 'role', 'email', 'created_at'])
            ->orderByDesc('id')
            ->get();

        return response()->json(['users' => $users]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => ['nullable', 'string', 'max:255', 'alpha_dash', Rule::unique('users', 'username')],
            'phone' => ['nullable', 'string', 'max:30', Rule::unique('users', 'phone')],
            'email' => ['required', 'email:rfc', 'max:255', Rule::unique('users', 'email')],
            'role' => ['required', 'string', Rule::in(['super_admin', 'user'])],
            'password' => ['required', 'string', Password::min(8)],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'username' => $data['username'] ?: null,
            'phone' => $data['phone'] ?: null,
            'email' => $data['email'],
            'role' => $data['role'],
            'password' => $data['password'],
        ]);

        return response()->json([
            'user' => $user->only(['id', 'name', 'username', 'phone', 'role', 'email', 'created_at']),
        ], 201);
    }

    public function show(User $user): JsonResponse
    {
        return response()->json([
            'user' => $user->only(['id', 'name', 'username', 'phone', 'role', 'email', 'created_at']),
        ]);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => ['nullable', 'string', 'max:255', 'alpha_dash', Rule::unique('users', 'username')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:30', Rule::unique('users', 'phone')->ignore($user->id)],
            'email' => ['required', 'email:rfc', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['required', 'string', Rule::in(['super_admin', 'user'])],
            'password' => ['nullable', 'string', Password::min(8)],
        ]);

        if ($user->isSuperAdmin() && ($data['role'] ?? $user->role) !== 'super_admin') {
            $otherSuperAdmins = User::query()
                ->where('role', 'super_admin')
                ->where('id', '!=', $user->id)
                ->exists();

            if (! $otherSuperAdmins) {
                return response()->json([
                    'message' => 'The last super admin role cannot be changed.',
                    'errors' => ['role' => ['The last super admin role cannot be changed.']],
                ], 422);
            }
        }

        $user->fill([
            'name' => $data['name'],
            'username' => $data['username'] ?? null,
            'phone' => $data['phone'] ?? null,
            'email' => $data['email'],
            'role' => $data['role'],
        ]);

        if (! empty($data['password'])) {
            $user->password = Hash::make($data['password']);
        }

        $user->save();

        return response()->json([
            'user' => $user->only(['id', 'name', 'username', 'phone', 'role', 'email', 'created_at']),
        ]);
    }

    public function destroy(Request $request, User $user): Response|JsonResponse
    {
        if ($request->user()->id === $user->id) {
            return response()->json([
                'message' => 'You cannot delete your own account.',
                'errors' => ['user' => ['You cannot delete your own account.']],
            ], 422);
        }

        if ($user->isSuperAdmin()) {
            $otherSuperAdmins = User::query()
                ->where('role', 'super_admin')
                ->where('id', '!=', $user->id)
                ->exists();

            if (! $otherSuperAdmins) {
                return response()->json([
                    'message' => 'The last super admin cannot be deleted.',
                    'errors' => ['user' => ['The last super admin cannot be deleted.']],
                ], 422);
            }
        }

        $user->delete();

        return response()->noContent();
    }
}
