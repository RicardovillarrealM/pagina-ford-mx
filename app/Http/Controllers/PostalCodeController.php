<?php

namespace App\Http\Controllers;

use App\Models\PostalCode;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class PostalCodeController extends Controller
{
    public function search($cp)
    {
        // d_codigo is the zip code column
        $result = PostalCode::where('d_codigo', $cp)->get();

        if ($result->isEmpty()) {
            $external = Http::timeout(8)->get("https://cp.terio.dev/v1/codigos-postales/{$cp}");

            if (!$external->ok()) {
                return response()->json(['error' => 'Código postal no encontrado'], 404);
            }

            $places = $external->json('datos', []);
            if (empty($places)) {
                return response()->json(['error' => 'Código postal no encontrado'], 404);
            }

            $first = $places[0];
            $colonias = collect($places)
                ->map(fn ($item) => [
                    'nombre' => $item['asentamiento'] ?? '',
                    'cp' => $item['codigo_postal'] ?? $cp,
                ])
                ->filter(fn ($item) => $item['nombre'] !== '')
                ->unique('nombre')
                ->sortBy('nombre')
                ->values();

            return response()->json([
                'estado' => $first['estado'] ?? '',
                'municipio' => $first['municipio'] ?? '',
                'colonias' => $colonias,
            ]);
        }

        // Get the first result for state and municipality
        // Assuming all entries for a CP belong to the same state/municipality (standard in Mexico)
        $first = $result->first();

        // Get all unique settlements (colonias) with their CPs
        // For a CP search, all CPs are the same (the searched CP), but for consistency/structure we return objects
        $colonias = $result->map(function ($item) {
            return [
                'nombre' => $item->d_asenta,
                'cp' => $item->d_codigo
            ];
        })->unique('nombre')->sortBy('nombre')->values();

        return response()->json([
            'estado' => $first->d_estado,
            'municipio' => $first->d_mnpio,
            'colonias' => $colonias
        ]);
    }
    public function getStates()
    {
        $states = PostalCode::distinct()->orderBy('d_estado')->pluck('d_estado');
        return response()->json($states);
    }

    public function getMunicipalities($state)
    {
        $municipalities = PostalCode::where('d_estado', $state)
            ->distinct()
            ->orderBy('d_mnpio')
            ->pluck('d_mnpio');
        return response()->json($municipalities);
    }

    public function getColoniasByMuni($state, $municipality)
    {
        $results = PostalCode::where('d_estado', $state)
            ->where('d_mnpio', $municipality)
            ->get(['d_asenta', 'd_codigo']);
        
        $colonias = $results->map(function ($item) {
            return [
                'nombre' => $item->d_asenta,
                'cp' => $item->d_codigo
            ];
        })->unique('nombre')->sortBy('nombre')->values();

        // Also return the most frequent CP or simply the first one to auto-fill
        // For simplicity/speed, taking the first one is the standard "default", 
        // but user can change it by picking a colonia with a different CP.
        $defaultCP = $results->first()->d_codigo ?? '';

        return response()->json([
            'colonias' => $colonias,
            'default_cp' => $defaultCP
        ]);
    }
}
