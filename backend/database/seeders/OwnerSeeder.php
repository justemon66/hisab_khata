<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class OwnerSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            return;
        }

        User::updateOrCreate(
            ['email' => 'owner@hisabkhata.local'],
            [
                'name' => 'Owner',
                'username' => 'owner',
                'phone' => '01700000000',
                'role' => 'super_admin',
                'password' => 'password',
                'email_verified_at' => now(),
            ]
        );
    }
}
