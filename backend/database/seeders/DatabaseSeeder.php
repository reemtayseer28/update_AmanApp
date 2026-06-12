<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // المشرف (Admin)
        User::create([
            'name' => 'Tasneem Nabil Abu Aqil',
            'username' => 'tasneem',
            'email' => 'tasneem@aman.com',
            'type' => 'مشرف',
            'password' => Hash::make('1234'),
        ]);

        // الضابط (Officer)
        User::create([
            'name' => 'Reem Tayseer Nashwiya',
            'username' => 'reem',
            'email' => 'reem@aman.com',
            'type' => 'ضابط',
            'password' => Hash::make('1234'),
        ]);

        // المواطن (Citizen)
        User::create([
            'name' => 'Salam Al-Muhtasib',
            'username' => 'salam',
            'email' => 'salam@aman.com',
            'type' => 'مواطن',
            'password' => Hash::make('1234'),
        ]);

        $this->call([
            ItemCategorySeeder::class,
        ]);
    }
}
