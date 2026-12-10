<?php

namespace Tests\Feature;

use App\Models\Enfant;
use App\Models\Facture;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FactureTest extends TestCase
{
    use RefreshDatabase;

    private function facture(float $montant = 200): Facture
    {
        return Facture::create([
            'enfant_id'  => Enfant::factory()->create()->id,
            'mois'       => 5,
            'annee'      => 2026,
            'montant_du' => $montant,
            'statut'     => 'en_attente',
        ]);
    }

    public function test_paiement_partiel_puis_solde(): void
    {
        $facture = $this->facture(200);
        $this->actingAs(Utilisateur::factory()->admin()->create(), 'sanctum');

        $this->postJson("/api/factures/{$facture->id}/paiement", ['montant' => 50, 'mode' => 'especes'])
            ->assertOk()
            ->assertJsonPath('data.statut', 'partiellement_regle')
            ->assertJsonPath('data.montant_paye', 50);

        $this->postJson("/api/factures/{$facture->id}/paiement", ['montant' => 150, 'mode' => 'carte'])
            ->assertOk()
            ->assertJsonPath('data.statut', 'regle');
    }

    public function test_paiement_superieur_au_reste_du_refuse(): void
    {
        $facture = $this->facture(100);
        $this->actingAs(Utilisateur::factory()->admin()->create(), 'sanctum');

        $this->postJson("/api/factures/{$facture->id}/paiement", ['montant' => 245, 'mode' => 'especes'])
            ->assertUnprocessable();
    }

    public function test_filtre_impaye(): void
    {
        $this->facture();
        Facture::create([
            'enfant_id' => Enfant::factory()->create()->id, 'mois' => 4, 'annee' => 2026,
            'montant_du' => 100, 'statut' => 'regle',
        ]);
        $this->actingAs(Utilisateur::factory()->admin()->create(), 'sanctum');

        $this->getJson('/api/factures?statut=impaye')->assertOk()->assertJsonCount(1, 'data');
    }
}
