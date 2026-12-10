<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\FactureResource;
use App\Models\Facture;
use App\Models\Paiement;
use Illuminate\Http\Request;

class FactureController extends Controller
{
    public function index(Request $request)
    {
        $request->validate(['statut' => 'nullable|in:en_attente,partiellement_regle,regle,impaye']);

        $factures = Facture::with(['enfant', 'paiements'])
            ->when($request->statut === 'impaye', fn ($q) => $q->where('statut', '!=', 'regle'))
            ->when($request->statut && $request->statut !== 'impaye', fn ($q) => $q->where('statut', $request->statut))
            ->latest()
            ->paginate(50);
        return FactureResource::collection($factures);
    }

    public function paiement(Request $request, Facture $facture)
    {
        abort_if($facture->statut === 'regle', 422, 'Cette facture est déjà réglée.');

        $reste = round((float) $facture->montant_du - (float) $facture->paiements()->sum('montant'), 2);

        $request->validate([
            'montant' => "required|numeric|min:0.01|max:{$reste}",
            'mode'    => 'required|in:especes,virement,cheque,carte',
            'note'    => 'nullable|string',
        ]);

        Paiement::create([
            'facture_id'    => $facture->id,
            'montant'       => $request->montant,
            'mode'          => $request->mode,
            'date_paiement' => now()->toDateString(),
            'note'          => $request->note,
        ]);

        $totalPaye = $facture->paiements()->sum('montant');
        if ($totalPaye >= $facture->montant_du) {
            $facture->update(['statut' => 'regle']);
        } elseif ($totalPaye > 0) {
            $facture->update(['statut' => 'partiellement_regle']);
        }

        return response()->json([
            'message' => 'Paiement enregistré.',
            'data'    => new FactureResource($facture->fresh()->load(['enfant', 'paiements'])),
        ]);
    }
}
