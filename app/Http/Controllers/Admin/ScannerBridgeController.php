<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Inertia\Inertia;

class ScannerBridgeController extends Controller
{
    /**
     * Crear una sesión de escaneo inalámbrico temporal.
     */
    public function createSession()
    {
        $sessionId = Str::random(12);
        Cache::put("scanner_session_{$sessionId}", [
            'status' => 'waiting',
            'sku' => null,
        ], now()->addMinutes(10));

        $bridgeUrl = url("/admin/scan-bridge/{$sessionId}");

        return response()->json([
            'session' => $sessionId,
            'bridge_url' => $bridgeUrl,
        ]);
    }

    /**
     * Mostrar la vista del escáner en el celular.
     */
    public function showBridge($sessionId)
    {
        return Inertia::render('Admin/MobileScannerBridge', [
            'sessionId' => $sessionId,
        ]);
    }

    /**
     * Enviar el código de barras escaneado desde el celular.
     */
    public function pushBarcode(Request $request, $sessionId)
    {
        $request->validate([
            'sku' => 'required|string|max:100',
        ]);

        $sku = trim($request->input('sku'));

        Cache::put("scanner_session_{$sessionId}", [
            'status' => 'scanned',
            'sku' => $sku,
        ], now()->addMinutes(10));

        return response()->json([
            'success' => true,
            'sku' => $sku,
        ]);
    }

    /**
     * Consultar el estado del escaneo desde la computadora (Polling).
     */
    public function pollBarcode($sessionId)
    {
        $data = Cache::get("scanner_session_{$sessionId}");

        if (!$data) {
            return response()->json([
                'status' => 'expired',
                'sku' => null,
            ]);
        }

        return response()->json($data);
    }
}
