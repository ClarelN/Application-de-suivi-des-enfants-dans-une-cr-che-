<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EnfantResource;
use App\Http\Resources\FactureResource;
use App\Http\Resources\SuiviJournalierResource;
use App\Models\Attendance;
use App\Models\SuiviJournalier;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ParentController extends Controller
{
    // GET /parent/enfant — premier enfant du parent connecté
    public function enfant()
    {
        $enfant = Auth::user()
            ->enfants()
            ->with('groupe', 'personnesAutorisees')
            ->first();

        if (!$enfant) {
            return response()->json(['data' => null], 200);
        }

        $today = Carbon::today()->toDateString();
        $presence = Attendance::where('enfant_id', $enfant->id)
            ->whereDate('date', $today)
            ->first();

        $resource = (new EnfantResource($enfant))->toArray(request());
        // null tant que l'éducateur n'a pas fait l'appel du jour.
        $resource['statut_presence'] = $presence?->status;

        return response()->json(['data' => $resource]);
    }

    // GET /parent/suivis — suivis des enfants du parent connecté
    public function suivis()
    {
        $enfantIds = Auth::user()->enfants()->pluck('enfants.id');

        $suivis = SuiviJournalier::with('enfant')
            ->whereIn('enfant_id', $enfantIds)
            ->latest('date')
            ->paginate(20);

        return SuiviJournalierResource::collection($suivis);
    }

    // GET /parent/suivi-today — suivi du jour du premier enfant
    public function suiviToday()
    {
        $enfantIds = Auth::user()->enfants()->pluck('enfants.id');

        $suivi = SuiviJournalier::whereIn('enfant_id', $enfantIds)
            ->whereDate('date', Carbon::today())
            ->first();

        return response()->json(['data' => $suivi ? new SuiviJournalierResource($suivi) : null]);
    }

    // GET /parent/facture-pending — plus ancienne facture non soldée
    public function facturePending()
    {
        $enfantIds = Auth::user()->enfants()->pluck('enfants.id');

        $facture = \App\Models\Facture::with(['enfant', 'paiements'])
            ->whereIn('enfant_id', $enfantIds)
            ->where('statut', '!=', 'regle')
            ->orderBy('annee')
            ->orderBy('mois')
            ->first();

        return response()->json(['data' => $facture ? new FactureResource($facture) : null]);
    }

    // GET /parent/factures — factures des enfants du parent connecté
    public function factures()
    {
        $enfantIds = Auth::user()->enfants()->pluck('enfants.id');

        $factures = \App\Models\Facture::with(['enfant', 'paiements'])
            ->whereIn('enfant_id', $enfantIds)
            ->orderByDesc('annee')->orderByDesc('mois')
            ->paginate(20);

        return FactureResource::collection($factures);
    }

    private const MAX_ABSENCE_DAYS = 60;

    private static function maxAbsenceEnd(Request $request): string
    {
        $debut = strtotime((string) $request->input('date_debut')) ?: time();

        return date('Y-m-d', strtotime('+' . self::MAX_ABSENCE_DAYS . ' days', $debut));
    }

    // POST /parent/absences — signaler une absence (60 jours maximum)
    public function signalerAbsence(Request $request)
    {
        $request->validate([
            'date_debut' => 'required|date',
            'date_fin'   => 'nullable|date|after_or_equal:date_debut|before_or_equal:' . self::maxAbsenceEnd($request),
            'motif'      => 'required|string|max:255',
            'note'       => 'nullable|string',
        ]);

        $enfant = Auth::user()->enfants()->first();

        if (!$enfant) {
            return response()->json(['message' => 'Aucun enfant associé à ce compte.'], 422);
        }

        $debut  = Carbon::parse($request->date_debut);
        $fin    = Carbon::parse($request->date_fin ?? $request->date_debut);
        $created = 0;

        for ($date = $debut->copy(); $date->lte($fin); $date->addDay()) {
            if ($date->isWeekday()) {
                Attendance::updateOrCreate(
                    ['enfant_id' => $enfant->id, 'date' => $date->toDateString()],
                    ['status' => 'absent']
                );
                $created++;
            }
        }

        return response()->json([
            'message' => "Absence signalée pour $created jour(s).",
        ]);
    }
}
