<?php

use App\Http\Controllers\Api\ActivityApiController;
use App\Http\Controllers\Api\AnnonceApiController;
use App\Http\Controllers\Api\AttendanceApiController;
use App\Http\Controllers\Api\ConsommationRepasController;
use App\Http\Controllers\Api\EnfantApiController;
use App\Http\Controllers\Api\EvenementApiController;
use App\Http\Controllers\Api\FactureController;
use App\Http\Controllers\Api\GroupeApiController;
use App\Http\Controllers\Api\IncidentController;
use App\Http\Controllers\Api\MessageApiController;
use App\Http\Controllers\Api\ParentController;
use App\Http\Controllers\Api\RapportController;
use App\Http\Controllers\Api\RepasController;
use App\Http\Controllers\Api\StatsController;
use App\Http\Controllers\Api\StockLogistiqueController;
use App\Http\Controllers\Api\SuiviJournalierController;
use App\Http\Controllers\Api\TarifController;
use App\Http\Controllers\Api\UtilisateurApiController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\ProfilController;
use App\Http\Resources\EnfantResource;
use App\Models\Groupe;
use Illuminate\Support\Facades\Route;

// ─── Public ──────────────────────────────────────────────────────────────────
Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:5,1')
    ->name('api.login');

Route::middleware('auth:sanctum')->group(function () {

    // ─── Tous les profils connectés ──────────────────────────────────────────
    Route::post('/logout', [AuthController::class, 'logout'])->name('api.logout');

    Route::prefix('profile')->name('api.profile.')->group(function () {
        Route::get('/', [ProfilController::class, 'show'])->name('show');
        Route::put('/', [ProfilController::class, 'update'])->name('update');
        Route::put('/password', [ProfilController::class, 'updatePassword'])->name('password');
    });

    // Les routes nommées doivent précéder apiResource pour ne pas être lues comme {message}.
    Route::get('messages/contacts', [MessageApiController::class, 'contacts']);
    Route::get('messages/conversation/{userId}', [MessageApiController::class, 'conversation'])
        ->whereNumber('userId');
    Route::apiResource('messages', MessageApiController::class)->only(['index', 'store', 'show', 'destroy']);
    Route::patch('messages/{message}', [MessageApiController::class, 'update']);

    Route::get('annonces', [AnnonceApiController::class, 'index']);
    Route::get('annonces/{annonce}', [AnnonceApiController::class, 'show']);
    Route::get('evenements', [EvenementApiController::class, 'index']);

    // ─── Espace parent ───────────────────────────────────────────────────────
    Route::middleware('role:parent')->prefix('parent')->group(function () {
        Route::get('enfant', [ParentController::class, 'enfant']);
        Route::get('suivis', [ParentController::class, 'suivis']);
        Route::get('suivi-today', [ParentController::class, 'suiviToday']);
        Route::get('factures', [ParentController::class, 'factures']);
        Route::get('facture-pending', [ParentController::class, 'facturePending']);
        Route::post('absences', [ParentController::class, 'signalerAbsence']);
    });

    // ─── Équipe : éducateurs et administrateurs ──────────────────────────────
    Route::middleware('role:administrateur,educateur')->group(function () {
        Route::get('enfants', [EnfantApiController::class, 'index']);
        Route::get('enfants/{enfant}', [EnfantApiController::class, 'show']);
        Route::get('groupes', [GroupeApiController::class, 'index']);
        Route::get('groupes/{groupe}', [GroupeApiController::class, 'show']);
        Route::get('groupes/{groupe}/enfants', fn (Groupe $groupe) => EnfantResource::collection(
            $groupe->enfants()->with('personnesAutorisees')->get()
        ))->name('api.groupes.enfants');

        Route::get('presences/rapport-journalier', [AttendanceApiController::class, 'dailyReport'])
            ->name('api.presences.rapport');
        Route::post('presences/batch', [AttendanceApiController::class, 'storeBatch'])
            ->name('api.presences.batch');
        Route::apiResource('presences', AttendanceApiController::class)
            ->parameters(['presences' => 'attendance']);

        Route::apiResource('activites', ActivityApiController::class)
            ->parameters(['activites' => 'activity']);

        Route::get('suivis', [SuiviJournalierController::class, 'index']);
        Route::post('suivis', [SuiviJournalierController::class, 'store']);

        Route::get('incidents', [IncidentController::class, 'index']);
        Route::post('incidents', [IncidentController::class, 'store']);
        Route::patch('incidents/{incident}', [IncidentController::class, 'update']);

        Route::get('repas', [RepasController::class, 'index']);
        Route::get('repas/{repas}', [RepasController::class, 'show']);
        Route::prefix('repas/{repas}/consommations')->name('api.repas.consommations.')->group(function () {
            Route::get('/', [ConsommationRepasController::class, 'index'])->name('index');
            Route::post('/', [ConsommationRepasController::class, 'store'])->name('store');
            Route::post('/groupe', [ConsommationRepasController::class, 'storeGroupe'])->name('groupe');
            Route::delete('/{enfant}', [ConsommationRepasController::class, 'destroy'])->name('destroy');
        });
    });

    // ─── Administration ──────────────────────────────────────────────────────
    Route::middleware('role:administrateur')->group(function () {
        Route::get('admin/stats', StatsController::class);
        Route::get('rapports/{type}', RapportController::class)
            ->whereIn('type', RapportController::TYPES);

        Route::post('enfants', [EnfantApiController::class, 'store']);
        Route::match(['put', 'patch'], 'enfants/{enfant}', [EnfantApiController::class, 'update']);
        Route::delete('enfants/{enfant}', [EnfantApiController::class, 'destroy']);

        Route::post('groupes', [GroupeApiController::class, 'store']);
        Route::match(['put', 'patch'], 'groupes/{groupe}', [GroupeApiController::class, 'update']);
        Route::delete('groupes/{groupe}', [GroupeApiController::class, 'destroy']);

        Route::post('annonces', [AnnonceApiController::class, 'store']);
        Route::match(['put', 'patch'], 'annonces/{annonce}', [AnnonceApiController::class, 'update']);
        Route::delete('annonces/{annonce}', [AnnonceApiController::class, 'destroy']);

        Route::post('repas', [RepasController::class, 'store']);
        Route::match(['put', 'patch'], 'repas/{repas}', [RepasController::class, 'update']);
        Route::delete('repas/{repas}', [RepasController::class, 'destroy']);

        Route::apiResource('stocks', StockLogistiqueController::class)
            ->parameters(['stocks' => 'stockLogistique']);

        Route::get('utilisateurs', [UtilisateurApiController::class, 'index']);
        Route::post('utilisateurs', [UtilisateurApiController::class, 'store']);
        Route::put('utilisateurs/{utilisateur}', [UtilisateurApiController::class, 'update']);

        Route::get('tarifs', [TarifController::class, 'index']);
        Route::post('tarifs', [TarifController::class, 'store']);
        Route::put('tarifs/{tarif}', [TarifController::class, 'update']);

        Route::get('factures', [FactureController::class, 'index']);
        Route::post('factures/{facture}/paiement', [FactureController::class, 'paiement']);
    });
});
