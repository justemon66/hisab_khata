<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeaders([
            'Origin' => 'http://localhost:3000',
            'Referer' => 'http://localhost:3000',
        ]);
        $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
    }

    public function test_forgot_password_returns_generic_response_for_existing_email(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'owner@hisabkhata.local']);

        $response = $this->postJson('/api/forgot-password', ['email' => $user->email]);

        $response->assertOk()->assertJson(['message' => 'If that email exists, a reset link has been sent.']);
        Notification::assertSentTo($user, ResetPassword::class);
    }

    public function test_forgot_password_returns_same_generic_response_for_unknown_email(): void
    {
        Notification::fake();

        $response = $this->postJson('/api/forgot-password', ['email' => 'missing@hisabkhata.local']);

        $response->assertOk()->assertJson(['message' => 'If that email exists, a reset link has been sent.']);
        Notification::assertNothingSent();
    }

    public function test_password_can_be_reset_with_valid_token(): void
    {
        $user = User::factory()->create(['email' => 'owner@hisabkhata.local']);
        $token = Password::createToken($user);

        $response = $this->postJson('/api/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

        $response->assertOk();
        $this->assertTrue(Hash::check('new-password', $user->fresh()->password));
    }

    public function test_reset_password_fails_with_invalid_token(): void
    {
        $user = User::factory()->create(['email' => 'owner@hisabkhata.local', 'password' => Hash::make('password')]);

        $response = $this->postJson('/api/reset-password', [
            'token' => 'invalid-token',
            'email' => $user->email,
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

        $response->assertStatus(422)->assertJsonValidationErrors(['email']);
        $this->assertTrue(Hash::check('password', $user->fresh()->password));
    }
}
