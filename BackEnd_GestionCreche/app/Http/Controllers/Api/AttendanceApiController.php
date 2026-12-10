<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PresenceResource;
use App\Models\Attendance;
use App\Models\Enfant;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AttendanceApiController extends Controller
{
    public function index(Request $request)
    {
        $query = Attendance::with('enfant')
            ->whereHas('enfant', fn ($q) => $q->visiblesPar($request->user()));

        if ($request->has('date')) {
            $query->whereDate('date', $request->date);
        }
        if ($request->has('enfant_id')) {
            $query->where('enfant_id', $request->enfant_id);
        }

        return PresenceResource::collection($query->latest()->paginate($request->integer('per_page', 200)));
    }

    public function store(Request $request)
    {
        $request->validate([
            'enfant_id' => 'required|exists:enfants,id',
            'date'      => 'required|date',
            'status'    => 'required|in:present,absent,retard',
        ]);

        $this->autoriserEnfants($request, [$request->enfant_id]);

        $attendance = Attendance::updateOrCreate(
            ['enfant_id' => $request->enfant_id, 'date' => $request->date],
            ['status'    => $request->status]
        );

        return (new PresenceResource($attendance->load('enfant')))
            ->additional(['message' => 'Présence enregistrée.'])
            ->response()->setStatusCode(201);
    }

    // POST /presences/batch — appel d'un groupe en une seule transaction
    public function storeBatch(Request $request)
    {
        $validated = $request->validate([
            'date'                  => 'required|date|before_or_equal:today',
            'presences'             => 'required|array|min:1|max:200',
            'presences.*.enfant_id' => 'required|distinct|exists:enfants,id',
            'presences.*.status'    => 'required|in:present,absent,retard',
        ]);

        $this->autoriserEnfants($request, array_column($validated['presences'], 'enfant_id'));

        $saved = DB::transaction(fn () => collect($validated['presences'])->map(
            fn (array $p) => Attendance::updateOrCreate(
                ['enfant_id' => $p['enfant_id'], 'date' => $validated['date']],
                ['status' => $p['status']]
            )
        ));

        return PresenceResource::collection($saved)
            ->additional(['message' => count($saved).' présence(s) enregistrée(s).']);
    }

    private function autoriserEnfants(Request $request, array $enfantIds): void
    {
        $visibles = Enfant::whereIn('id', $enfantIds)->visiblesPar($request->user())->count();

        abort_if($visibles !== count(array_unique($enfantIds)), 403, 'Certains enfants ne font pas partie de vos groupes.');
    }

    public function show(Attendance $attendance)
    {
        return new PresenceResource($attendance->load('enfant'));
    }

    public function update(Request $request, Attendance $attendance)
    {
        $request->validate(['status' => 'required|in:present,absent,retard']);
        $attendance->update($request->only('status'));

        return new PresenceResource($attendance->load('enfant'));
    }

    public function destroy(Attendance $attendance)
    {
        $attendance->delete();

        return response()->json(['message' => 'Présence supprimée.']);
    }

    public function dailyReport()
    {
        $today = Carbon::today();

        $presences = Attendance::with('enfant')
            ->whereDate('date', $today)
            ->get();

        return response()->json([
            'date'    => $today->toDateString(),
            'data'    => [
                'present' => PresenceResource::collection($presences->where('status', 'present')->values()),
                'absent'  => PresenceResource::collection($presences->where('status', 'absent')->values()),
                'retard'  => PresenceResource::collection($presences->where('status', 'retard')->values()),
            ],
        ]);
    }
}
