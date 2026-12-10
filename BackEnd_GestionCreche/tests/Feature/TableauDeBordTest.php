<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Enfant;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TableauDeBordTest extends TestCase
{
    use RefreshDatabase;

    public function test_stats_admin(): void
    {
        $enfant = Enfant::factory()->create(['statut' => 'actif']);
        Attendance::create(['enfant_id' => $enfant->id, 'date' => today(), 'status' => 'present']);
        $this->actingAs(Utilisateur::factory()->admin()->create(), 'sanctum');

        $this->getJson('/api/admin/stats')
            ->assertOk()
            ->assertJsonPath('data.enfants', 1)
            ->assertJsonPath('data.presents', 1)
            ->assertJsonPath('data.factures_impayees', 0)
            ->assertJsonPath('data.groupes.0.presents', 1)
            ->assertJsonPath('data.groupes.0.total', 1);
    }

    public function test_rapport_csv_des_enfants(): void
    {
        Enfant::factory()->create(['nom' => 'Martin', 'prenom' => 'Lucas']);
        $this->actingAs(Utilisateur::factory()->admin()->create(), 'sanctum');

        $response = $this->get('/api/rapports/enfants?mois=5&annee=2026');

        $response->assertOk()->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
        $this->assertStringContainsString('Martin;Lucas', $response->streamedContent());
    }

    public function test_rapport_inconnu_renvoie_404(): void
    {
        $this->actingAs(Utilisateur::factory()->admin()->create(), 'sanctum');

        $this->getJson('/api/rapports/salaires?mois=5&annee=2026')->assertNotFound();
    }

    public function test_absence_parent_limitee_a_60_jours(): void
    {
        $parent = Utilisateur::factory()->parent()->create();
        $parent->enfants()->attach(Enfant::factory()->create()->id, ['lien_parente' => 'mere', 'responsable_principal' => true]);
        $this->actingAs($parent, 'sanctum');

        $this->postJson('/api/parent/absences', [
            'date_debut' => '2026-01-01',
            'date_fin' => '2030-01-01',
            'motif' => 'Voyage',
        ])->assertUnprocessable();
    }

    public function test_suivi_du_jour_vide_pour_un_parent_sans_suivi(): void
    {
        $this->actingAs(Utilisateur::factory()->parent()->create(), 'sanctum');

        $this->getJson('/api/parent/suivi-today')->assertOk()->assertJsonPath('data', null);
        $this->getJson('/api/parent/facture-pending')->assertOk()->assertJsonPath('data', null);
    }
}
