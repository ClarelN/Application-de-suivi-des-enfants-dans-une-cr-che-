<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Evenement;
use Illuminate\Http\JsonResponse;

class EvenementApiController extends Controller
{
    // GET /evenements — événements à venir, du plus proche au plus lointain
    public function index(): JsonResponse
    {
        $evenements = Evenement::where('date_fin', '>=', now())
            ->orderBy('date_debut')
            ->limit(20)
            ->get(['id', 'titre', 'description', 'date_debut', 'date_fin', 'places_max']);

        return response()->json(['data' => $evenements]);
    }
}
