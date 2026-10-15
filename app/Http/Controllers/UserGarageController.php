<?php

namespace App\Http\Controllers;

use App\Models\UserGarage;
use Illuminate\Http\Request;

class UserGarageController extends Controller
{
    /**
     * Obtener los vehículos guardados en la cochera del usuario (máximo 5)
     */
    public function index(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'authenticated' => false,
                'vehicles' => [],
            ]);
        }

        $vehicles = $user->garage()
            ->latest()
            ->take(5)
            ->get(['user_garage_id as id', 'year', 'brand', 'model', 'version']);

        return response()->json([
            'authenticated' => true,
            'vehicles' => $vehicles,
        ]);
    }

    /**
     * Guardar un nuevo vehículo en la cochera del usuario (límite de 5)
     */
    public function store(Request $request)
    {
        $request->validate([
            'year' => 'required|string|max:10',
            'brand' => 'required|string|max:100',
            'model' => 'required|string|max:150',
            'version' => 'nullable|string|max:255',
        ]);

        $user = $request->user();
        $version = $request->filled('version') ? trim($request->version) : 'Todas';

        // 1. Verificar si ya existe este mismo auto en la cochera
        $existing = $user->garage()
            ->where('year', $request->year)
            ->where('brand', $request->brand)
            ->where('model', $request->model)
            ->where('version', $version)
            ->first();

        if ($existing) {
            return response()->json([
                'message' => 'Este vehículo ya está en tu cochera.',
                'vehicle' => [
                    'id' => $existing->user_garage_id,
                    'year' => $existing->year,
                    'brand' => $existing->brand,
                    'model' => $existing->model,
                    'version' => $existing->version,
                ],
                'count' => $user->garage()->count(),
            ]);
        }

        // 2. Verificar límite de 5 vehículos
        if ($user->garage()->count() >= 5) {
            return response()->json([
                'error' => 'Has alcanzado el límite máximo de 5 vehículos en tu cochera. Elimina uno si deseas agregar otro nuevo.'
            ], 422);
        }

        // 3. Crear vehículo
        $vehicle = $user->garage()->create([
            'year' => trim($request->year),
            'brand' => trim($request->brand),
            'model' => trim($request->model),
            'version' => $version,
        ]);

        return response()->json([
            'message' => 'Vehículo guardado exitosamente en tu cochera.',
            'vehicle' => [
                'id' => $vehicle->user_garage_id,
                'year' => $vehicle->year,
                'brand' => $vehicle->brand,
                'model' => $vehicle->model,
                'version' => $vehicle->version,
            ],
            'count' => $user->garage()->count(),
        ], 201);
    }

    /**
     * Eliminar un vehículo de la cochera del usuario
     */
    public function destroy(Request $request, $id)
    {
        $vehicle = $request->user()->garage()->where('user_garage_id', $id)->first();

        if ($vehicle) {
            $vehicle->delete();
            return response()->json(['message' => 'Vehículo eliminado de tu cochera.']);
        }

        return response()->json(['error' => 'Vehículo no encontrado.'], 404);
    }
}
