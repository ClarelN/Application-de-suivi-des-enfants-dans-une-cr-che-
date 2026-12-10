<?php

namespace Tests\Feature;

use App\Models\Enfant;
use App\Models\Message;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AutorisationTest extends TestCase
{
    use RefreshDatabase;

    public function test_un_parent_ne_peut_pas_creer_de_compte(): void
    {
        $this->actingAs(Utilisateur::factory()->parent()->create(), 'sanctum');

        $this->postJson('/api/utilisateurs', [
            'nom' => 'Pirate', 'prenom' => 'Admin', 'email' => 'pirate@example.com',
            'password' => 'motdepasse', 'role' => 'administrateur',
        ])->assertForbidden();

        $this->assertDatabaseMissing('utilisateurs', ['email' => 'pirate@example.com']);
    }

    public function test_un_parent_ne_peut_pas_lister_ni_supprimer_les_enfants(): void
    {
        $enfant = Enfant::factory()->create();
        $this->actingAs(Utilisateur::factory()->parent()->create(), 'sanctum');

        $this->getJson('/api/enfants')->assertForbidden();
        $this->deleteJson("/api/enfants/{$enfant->id}")->assertForbidden();
    }

    public function test_un_educateur_consulte_les_enfants_mais_ne_les_supprime_pas(): void
    {
        $enfant = Enfant::factory()->create();
        $this->actingAs(Utilisateur::factory()->educateur()->create(), 'sanctum');

        $this->getJson('/api/enfants')->assertOk();
        $this->deleteJson("/api/enfants/{$enfant->id}")->assertForbidden();
        $this->getJson('/api/tarifs')->assertForbidden();
    }

    public function test_espace_parent_reserve_aux_parents(): void
    {
        $this->actingAs(Utilisateur::factory()->educateur()->create(), 'sanctum');

        $this->getJson('/api/parent/enfant')->assertForbidden();
    }

    public function test_un_message_n_est_lisible_que_par_ses_participants(): void
    {
        $message = Message::create([
            'expediteur_id' => Utilisateur::factory()->admin()->create()->id,
            'destinataire_id' => Utilisateur::factory()->educateur()->create()->id,
            'sujet' => 'Privé',
            'corps' => 'Contenu privé',
        ]);

        $this->actingAs(Utilisateur::factory()->parent()->create(), 'sanctum');

        $this->getJson("/api/messages/{$message->id}")->assertForbidden();
        $this->deleteJson("/api/messages/{$message->id}")->assertForbidden();
        $this->assertDatabaseHas('messages', ['id' => $message->id]);
    }

    public function test_un_parent_ne_peut_ecrire_qu_a_ses_contacts(): void
    {
        $autreParent = Utilisateur::factory()->parent()->create();
        $this->actingAs(Utilisateur::factory()->parent()->create(), 'sanctum');

        $this->postJson('/api/messages', [
            'destinataire_id' => $autreParent->id,
            'corps' => 'Bonjour',
        ])->assertForbidden();
    }

    public function test_connexion_limitee_apres_cinq_echecs(): void
    {
        Utilisateur::factory()->create(['email' => 'cible@example.com']);

        foreach (range(1, 5) as $_) {
            $this->postJson('/api/login', ['email' => 'cible@example.com', 'password' => 'faux'])
                ->assertUnauthorized();
        }

        $this->postJson('/api/login', ['email' => 'cible@example.com', 'password' => 'faux'])
            ->assertStatus(429);
    }

    public function test_un_educateur_ne_voit_que_les_enfants_de_ses_groupes(): void
    {
        $educateur = Utilisateur::factory()->educateur()->create();
        $sonEnfant = Enfant::factory()->create();
        $educateur->groupes()->attach($sonEnfant->groupe_id);
        Enfant::factory()->create();

        $this->actingAs($educateur, 'sanctum');

        $this->getJson('/api/enfants')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $sonEnfant->id);
    }
}
