<?php

namespace Tests\Feature;

use App\Models\Enfant;
use App\Models\Groupe;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SuiviJournalierTest extends TestCase
{
    use RefreshDatabase;

    private function educateurDe(Groupe $groupe): Utilisateur
    {
        $educateur = Utilisateur::factory()->create(['role' => 'educateur']);
        $educateur->groupes()->attach($groupe);

        return $educateur;
    }

    public function test_un_educateur_saisit_et_relit_le_suivi_d_un_enfant_de_son_groupe(): void
    {
        $enfant = Enfant::factory()->create();
        Sanctum::actingAs($this->educateurDe($enfant->groupe));

        $this->postJson('/api/suivis', [
            'enfant_id' => $enfant->id,
            'date'      => now()->toDateString(),
            'repas'     => 'un_peu',
            'humeur'    => 4,
        ])->assertCreated();

        $this->getJson("/api/suivis?enfant_id={$enfant->id}")
            ->assertOk()
            ->assertJsonPath('data.0.repas', 'un_peu')
            ->assertJsonPath('data.0.humeur', 4);
    }

    public function test_un_educateur_n_accede_pas_aux_enfants_des_autres_groupes(): void
    {
        $enfant = Enfant::factory()->create();
        Sanctum::actingAs($this->educateurDe(Groupe::factory()->create()));

        $this->getJson("/api/enfants/{$enfant->id}")->assertForbidden();
        $this->getJson("/api/suivis?enfant_id={$enfant->id}")->assertForbidden();
        $this->postJson('/api/suivis', [
            'enfant_id' => $enfant->id,
            'date'      => now()->toDateString(),
        ])->assertForbidden();
    }

    public function test_un_suivi_ne_peut_pas_etre_date_dans_le_futur(): void
    {
        $enfant = Enfant::factory()->create();
        Sanctum::actingAs($this->educateurDe($enfant->groupe));

        $this->postJson('/api/suivis', [
            'enfant_id' => $enfant->id,
            'date'      => now()->addDay()->toDateString(),
        ])->assertUnprocessable()->assertJsonValidationErrors('date');
    }

    public function test_les_presences_d_un_educateur_se_limitent_a_ses_groupes(): void
    {
        $sonEnfant = Enfant::factory()->create();
        $autreEnfant = Enfant::factory()->create();
        Sanctum::actingAs($this->educateurDe($sonEnfant->groupe));
        $date = now()->toDateString();

        $this->postJson('/api/presences/batch', [
            'date'      => $date,
            'presences' => [['enfant_id' => $autreEnfant->id, 'status' => 'present']],
        ])->assertForbidden();

        $this->postJson('/api/presences/batch', [
            'date'      => $date,
            'presences' => [['enfant_id' => $sonEnfant->id, 'status' => 'present']],
        ])->assertOk();

        \App\Models\Attendance::create(['enfant_id' => $autreEnfant->id, 'date' => $date, 'status' => 'absent']);

        $this->getJson("/api/presences?date={$date}")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.enfant_id', $sonEnfant->id);
    }
}
