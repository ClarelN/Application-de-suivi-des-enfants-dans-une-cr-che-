<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SuiviJournalierResource;
use App\Models\Enfant;
use App\Models\SuiviJournalier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SuiviJournalierController extends Controller
{
    public function index(Request $request)
    {
        $request->validate(['enfant_id' => 'required|integer|exists:enfants,id']);

        $enfant = Enfant::findOrFail($request->enfant_id);
        abort_unless($request->user()->peutSuivre($enfant), 403, 'Cet enfant ne fait pas partie de vos groupes.');

        $suivis = $enfant->suivisJournaliers()->with('enfant')->latest('date')->paginate($request->integer('per_page', 20));

        return SuiviJournalierResource::collection($suivis);
    }

    public function store(Request $request)
    {
        $request->validate([
            'enfant_id'   => 'required|exists:enfants,id',
            'date'        => 'required|date|before_or_equal:today',
            'repas'       => 'nullable|in:tout,un_peu,rien',
            'sieste_debut'=> 'nullable|date_format:H:i',
            'sieste_fin'  => 'nullable|date_format:H:i',
            'humeur'      => 'nullable|integer|min:1|max:5',
            'note'        => 'nullable|string|max:2000',
        ]);

        abort_unless(
            $request->user()->peutSuivre(Enfant::findOrFail($request->enfant_id)),
            403,
            'Cet enfant ne fait pas partie de vos groupes.'
        );

        $suivi = SuiviJournalier::updateOrCreate(
            ['enfant_id' => $request->enfant_id, 'date' => $request->date],
            [
                'educateur_id' => Auth::id(),
                'repas'        => $request->repas,
                'sieste_debut' => $request->sieste_debut,
                'sieste_fin'   => $request->sieste_fin,
                'humeur'       => $request->humeur,
                'note'         => $request->note,
            ]
        );

        return (new SuiviJournalierResource($suivi->load('enfant')))
            ->response()->setStatusCode(201);
    }
}
