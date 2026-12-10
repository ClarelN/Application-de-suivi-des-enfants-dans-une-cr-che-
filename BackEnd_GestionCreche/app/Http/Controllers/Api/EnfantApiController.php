<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EnfantResource;
use App\Models\Enfant;
use Illuminate\Http\Request;

class EnfantApiController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'per_page'  => 'nullable|integer|between:1,200',
            'groupe_id' => 'nullable|integer',
        ]);

        $enfants = Enfant::with('groupe', 'personnesAutorisees')
            ->when($request->groupe_id, fn ($q, $groupeId) => $q->where('groupe_id', $groupeId))
            // Un éducateur ne voit que les enfants de ses groupes.
            ->when($request->user()->role === 'educateur', fn ($q) => $q
                ->whereIn('groupe_id', $request->user()->groupes()->pluck('groupes.id')))
            ->orderBy('nom')
            ->orderBy('prenom')
            ->paginate($request->integer('per_page', 100));

        return EnfantResource::collection($enfants);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom'            => 'required|string|max:255',
            'prenom'         => 'required|string|max:255',
            'date_naissance' => 'required|date|before_or_equal:today',
            'sexe'           => 'required|in:M,F',
            'groupe_id'      => 'nullable|exists:groupes,id',
            'allergie'       => 'nullable|string',
            'obs_medicale'   => 'nullable|string',
        ]);

        $enfant = Enfant::create($validated);

        return (new EnfantResource($enfant->load('groupe')))->response()->setStatusCode(201);
    }

    public function show(Enfant $enfant)
    {
        $enfant->load('groupe', 'personnesAutorisees');
        return new EnfantResource($enfant);
    }

    public function update(Request $request, Enfant $enfant)
    {
        $validated = $request->validate([
            'nom'            => 'sometimes|string|max:255',
            'prenom'         => 'sometimes|string|max:255',
            'date_naissance' => 'sometimes|date|before_or_equal:today',
            'sexe'           => 'sometimes|in:M,F',
            'groupe_id'      => 'nullable|exists:groupes,id',
            'allergie'       => 'nullable|string',
            'obs_medicale'   => 'nullable|string',
            'statut'         => 'sometimes|in:actif,inactif,archive',
        ]);

        $enfant->update($validated);

        return new EnfantResource($enfant->load('groupe'));
    }

    public function destroy(Enfant $enfant)
    {
        $enfant->delete();
        return response()->json(['message' => 'Enfant supprimé avec succès.'], 200);
    }
}
