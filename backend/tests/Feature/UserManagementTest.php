<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->app['cache']->flush();
    }

    private function superAdmin(): User
    {
        return User::factory()->create([
            'role' => 'super_admin',
            'email' => 'admin@example.com',
            'username' => 'admin',
        ]);
    }

    public function test_super_admin_can_list_users(): void
    {
        $admin = $this->superAdmin();
        User::factory()->create(['name' => 'Normal User', 'email' => 'normal@example.com']);

        $response = $this->actingAs($admin)->getJson('/api/users');

        $response->assertOk()
            ->assertJsonCount(2, 'users')
            ->assertJsonPath('users.0.email', 'normal@example.com');
    }

    public function test_super_admin_can_create_user(): void
    {
        $admin = $this->superAdmin();

        $response = $this->actingAs($admin)->postJson('/api/users', [
            'name' => 'New User',
            'username' => 'newuser',
            'phone' => '01711111111',
            'email' => 'new@example.com',
            'role' => 'user',
            'password' => 'password123',
        ]);

        $response->assertCreated()->assertJsonPath('user.email', 'new@example.com');
        $this->assertDatabaseHas('users', ['email' => 'new@example.com', 'username' => 'newuser', 'role' => 'user']);
    }

    public function test_super_admin_can_update_user(): void
    {
        $admin = $this->superAdmin();
        $user = User::factory()->create(['name' => 'Old', 'email' => 'old@example.com', 'role' => 'user']);

        $response = $this->actingAs($admin)->putJson('/api/users/'.$user->id, [
            'name' => 'Updated',
            'username' => 'updated',
            'phone' => '01722222222',
            'email' => 'updated@example.com',
            'role' => 'super_admin',
            'password' => '',
        ]);

        $response->assertOk()->assertJsonPath('user.name', 'Updated')->assertJsonPath('user.role', 'super_admin');
        $this->assertDatabaseHas('users', ['id' => $user->id, 'email' => 'updated@example.com', 'role' => 'super_admin']);
    }

    public function test_super_admin_can_delete_user(): void
    {
        $admin = $this->superAdmin();
        $user = User::factory()->create();

        $response = $this->actingAs($admin)->deleteJson('/api/users/'.$user->id);

        $response->assertNoContent();
        $this->assertDatabaseMissing('users', ['id' => $user->id]);
    }

    public function test_normal_user_cannot_access_user_management(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        $this->actingAs($user)->getJson('/api/users')->assertForbidden();
        $this->actingAs($user)->postJson('/api/users', [])->assertForbidden();
    }

    public function test_guest_cannot_access_user_management(): void
    {
        $this->getJson('/api/users')->assertUnauthorized();
    }

    public function test_super_admin_cannot_delete_self(): void
    {
        $admin = $this->superAdmin();

        $this->actingAs($admin)->deleteJson('/api/users/'.$admin->id)
            ->assertStatus(422);
        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }

    public function test_last_super_admin_cannot_be_demoted_or_deleted(): void
    {
        $admin = $this->superAdmin();

        $this->actingAs($admin)->putJson('/api/users/'.$admin->id, [
            'name' => $admin->name,
            'username' => $admin->username,
            'phone' => $admin->phone,
            'email' => $admin->email,
            'role' => 'user',
            'password' => '',
        ])->assertStatus(422);

        $this->assertDatabaseHas('users', ['id' => $admin->id, 'role' => 'super_admin']);
    }
}
