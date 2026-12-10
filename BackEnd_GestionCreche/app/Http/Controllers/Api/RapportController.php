<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Attendance;
use App\Models\Enfant;
use App\Models\Facture;
use App\Models\Incident;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * GET /rapports/{type}?mois=&annee= — export CSV mensuel (séparateur « ; », UTF-8 avec BOM
 * pour une ouverture directe dans Excel).
 */
class RapportController extends Controller
{
    public const TYPES = ['presences', 'enfants', 'factures', 'incidents', 'activites'];

    public function __invoke(Request $request, string $type): StreamedResponse
    {
        $validated = $request->validate([
            'mois' => 'required|integer|between:1,12',
            'annee' => 'required|integer|between:2000,2100',
        ]);

        $debut = CarbonImmutable::create($validated['annee'], $validated['mois'], 1)->startOfDay();
        $fin = $debut->endOfMonth();

        [$header, $rows] = match ($type) {
            'presences' => $this->presences($debut, $fin),
            'enfants' => $this->enfants(),
            'factures' => $this->factures($debut),
            'incidents' => $this->incidents($debut, $fin),
            'activites' => $this->activites($debut, $fin),
        };

        $filename = sprintf('%s_%04d-%02d.csv', $type, $validated['annee'], $validated['mois']);

        return response()->streamDownload(function () use ($header, $rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, $header, ';');
            foreach ($rows as $row) {
                fputcsv($out, $row, ';');
            }
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    private function presences(CarbonImmutable $debut, CarbonImmutable $fin): array
    {
        $rows = Attendance::with('enfant.groupe')
            ->whereBetween('date', [$debut->toDateString(), $fin->toDateString()])
            ->orderBy('date')
            ->get()
            ->map(fn ($a) => [
                $a->date?->format('Y-m-d'),
                $a->enfant?->nom,
                $a->enfant?->prenom,
                $a->enfant?->groupe?->nom,
                $a->status,
            ]);

        return [['Date', 'Nom', 'Prénom', 'Groupe', 'Statut'], $rows];
    }

    private function enfants(): array
    {
        $rows = Enfant::with('groupe')
            ->orderBy('nom')
            ->get()
            ->map(fn ($e) => [
                $e->nom,
                $e->prenom,
                $e->date_naissance?->format('Y-m-d'),
                $e->sexe,
                $e->groupe?->nom,
                $e->allergie,
                $e->statut,
            ]);

        return [['Nom', 'Prénom', 'Date de naissance', 'Sexe', 'Groupe', 'Allergies', 'Statut'], $rows];
    }

    private function factures(CarbonImmutable $debut): array
    {
        $rows = Facture::with(['enfant', 'paiements'])
            ->where('mois', $debut->month)
            ->where('annee', $debut->year)
            ->get()
            ->map(fn ($f) => [
                $f->enfant?->nom,
                $f->enfant?->prenom,
                number_format((float) $f->montant_du, 2, ',', ''),
                number_format((float) $f->paiements->sum('montant'), 2, ',', ''),
                $f->statut,
            ]);

        return [['Nom', 'Prénom', 'Montant dû', 'Montant payé', 'Statut'], $rows];
    }

    private function incidents(CarbonImmutable $debut, CarbonImmutable $fin): array
    {
        $rows = Incident::with('enfant')
            ->whereBetween('date', [$debut->toDateString(), $fin->toDateString()])
            ->orderBy('date')
            ->get()
            ->map(fn ($i) => [
                $i->date?->format('Y-m-d'),
                $i->enfant?->nom,
                $i->enfant?->prenom,
                $i->type,
                $i->gravite,
                $i->traite ? 'oui' : 'non',
                $i->description,
            ]);

        return [['Date', 'Nom', 'Prénom', 'Type', 'Gravité', 'Traité', 'Description'], $rows];
    }

    private function activites(CarbonImmutable $debut, CarbonImmutable $fin): array
    {
        $rows = Activity::whereBetween('start_time', [$debut, $fin])
            ->orderBy('start_time')
            ->get()
            ->map(fn ($a) => [
                $a->start_time?->format('Y-m-d H:i'),
                $a->end_time?->format('Y-m-d H:i'),
                $a->title,
                $a->description,
            ]);

        return [['Début', 'Fin', 'Activité', 'Description'], $rows];
    }
}
