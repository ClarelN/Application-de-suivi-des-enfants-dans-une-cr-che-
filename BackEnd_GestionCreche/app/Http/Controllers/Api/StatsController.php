<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Enfant;
use App\Models\Facture;
use App\Models\Groupe;
use App\Models\Incident;
use Illuminate\Http\JsonResponse;

class StatsController extends Controller
{
    // GET /admin/stats — indicateurs du tableau de bord administrateur
    public function __invoke(): JsonResponse
    {
        return response()->json(['data' => [
            'enfants' => Enfant::where('statut', 'actif')->count(),
            'presents' => Attendance::whereDate('date', today())
                ->whereIn('status', ['present', 'retard'])
                ->count(),
            'incidents' => Incident::where('traite', false)->count(),
            'factures_impayees' => Facture::where('statut', '!=', 'regle')->count(),
            'groupes'           => $this->presencesParGroupe(),
        ]]);
    }

    private function presencesParGroupe(): array
    {
        return Groupe::query()
            ->withCount(['enfants as total' => fn ($q) => $q->where('statut', 'actif')])
            ->withCount(['enfants as presents' => fn ($q) => $q
                ->where('statut', 'actif')
                ->whereHas('presences', fn ($a) => $a
                    ->whereDate('date', today())
                    ->whereIn('status', ['present', 'retard']))])
            ->orderBy('nom')
            ->get(['id', 'nom', 'couleur'])
            ->map(fn (Groupe $g) => [
                'id'       => $g->id,
                'nom'      => $g->nom,
                'couleur'  => $g->couleur,
                'presents' => $g->presents,
                'total'    => $g->total,
            ])
            ->all();
    }
}
