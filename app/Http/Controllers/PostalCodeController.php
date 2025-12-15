<?php

namespace App\Http\Controllers;

use App\Models\PostalCode;
use Illuminate\Http\Request;

class PostalCodeController extends Controller
{
    public function search($cp)
    {
        // d_codigo is the zip code column
        $result = PostalCode::where('d_codigo', $cp)->get();

        if ($result->isEmpty()) {
            return response()->json(['error' => 'Código postal no encontrado'], 404);
        }

        // Get the first result for state and municipality
        // Assuming all entries for a CP belong to the same state/municipality (standard in Mexico)
        $first = $result->first();

        // Get all unique settlements (colonias)
        $colonias = $result->pluck('d_asenta')->unique()->values();

        return response()->json([
            'estado' => $first->d_estado,
            'municipio' => $first->d_mnpio,
            'colonias' => $colonias
        ]);
    }
}
