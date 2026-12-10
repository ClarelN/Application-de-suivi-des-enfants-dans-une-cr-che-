<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // Portable MySQL / SQLite, contrairement à SET FOREIGN_KEY_CHECKS.
        Schema::disableForeignKeyConstraints();

        $this->call([
            GroupeSeeder::class,
            UtilisateurSeeder::class,
            EnfantSeeder::class,
            ActivitySeeder::class,
            AttendanceSeeder::class,
            PersonneAutoriseeSeeder::class,
            MessageSeeder::class,
            EvenementSeeder::class,
            AnnonceSeeder::class,
            RepasSeeder::class,
            StockLogistiqueSeeder::class,
        ]);

        Schema::enableForeignKeyConstraints();
    }
}
