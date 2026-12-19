<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->app['cache']->flush();
        $this->withHeaders([
            'Origin' => 'http://localhost:3000',
            'Referer' => 'http://localhost:3000',
        ]);
        $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
    }

    public function test_user_can_login_with_email(): void
    {
        $user = User::factory()->create([
            'email' => 'owner@hisabkhata.local',
            'username' => 'owner',
            'phone' => '01700000000',
            'password' => Hash::make('password'),
        ]);

        $response = $this->postJson('/api/login', [
            'login' => 'owner@hisabkhata.local',
            'password' => 'password',
        ]);
        $this->assertSame(200, $response->status(), $response->getContent());
        $response->assertJsonPath('user.email', $user->email);
        $this->assertAuthenticatedAs($user);

        $this->getJson('/api/user')->assertOk()->assertJsonPath('user.email', $user->email);
    }

    public function test_user_can_login_with_username_and_phone(): void
    {
        $user = User::factory()->create([
            'email' => 'owner2@example.com',
            'username' => 'owner2',
            'phone' => '01800000000',
            'password' => Hash::make('password'),
        ]);

        $this->postJson('/api/login', ['login' => 'owner2', 'password' => 'password'])
            ->assertOk()->assertJsonPath('user.id', $user->id);
        $this->postJson('/api/logout')->assertNoContent();

        $this->postJson('/api/login', ['login' => '01800000000', 'password' => 'password'])
            ->assertOk()->assertJsonPath('user.id', $user->id);
    }

    public function test_login_fails_with_wrong_password_or_unknown_identifier(): void
    {
        $user = User::factory()->create([
            'email' => 'owner3@example.com',
            'username' => 'owner3',
            'password' => Hash::make('password'),
        ]);

        $this->postJson('/api/login', ['login' => 'owner3@example.com', 'password' => 'wrong'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['login']);

        $this->assertGuest();

        $this->postJson('/api/login', ['login' => 'nosuchuser', 'password' => 'password'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['login']);

        $this->assertGuest();
        $this->assertDatabaseHas('users', ['id' => $user->id]);
    }

    public function test_guest_cannot_access_user_endpoint(): void
    {
        $this->getJson('/api/user')->assertStatus(401);
    }

    public function test_user_can_logout(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('password'),
        ]);

        $this->postJson('/api/login', ['login' => $user->email, 'password' => 'password'])->assertOk();
        $this->assertAuthenticatedAs($user);

        $this->postJson('/api/logout')->assertNoContent();

        $this->app['auth']->forgetGuards();
        $this->getJson('/api/user')->assertStatus(401);
    }

    public function test_login_requires_fields(): void
    {
        $this->postJson('/api/login', [])->assertStatus(422)->assertJsonValidationErrors(['login', 'password']);
    }

    public function test_owner_seeder_is_idempotent_and_creates_loginable_user_in_testing(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('users', 1);
        $user = User::query()->where('email', 'owner@hisabkhata.local')->firstOrFail();
        $this->assertSame('owner', $user->username);
        $this->assertSame('01700000000', $user->phone);

        $this->postJson('/api/login', ['login' => 'owner@hisabkhata.local', 'password' => 'password'])->assertOk();
    }
}
