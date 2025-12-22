<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Pedido;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class ClientController extends Controller
{
    public function index(Request $request)
    {
        $clientsQuery = User::where('rol', '!=', 'admin')
            ->when($request->search, function ($query, $search) {
                $query->where('name', 'like', '%' . $search . '%')
                    ->orWhere('email', 'like', '%' . $search . '%');
            });

        $clients = $clientsQuery->orderBy('created_at', 'desc')->paginate(10)->withQueryString();
        $totalClients = User::where('rol', '!=', 'admin')->count();

        // Clientes activos: Aquellos que han hecho un pedido en los últimos 90 días
        $activeClients = User::where('rol', '!=', 'admin')
            ->whereHas('pedidos', function ($query) {
                $query->where('created_at', '>', now()->subDays(90));
            })->count();

        // Calcular promedios reales
        $totalOrders = Pedido::count();
        $totalRevenue = Pedido::where('estado', '!=', 'cancelado')->sum('total');

        $avgOrders = $totalClients > 0 ? round($totalOrders / $totalClients, 1) : 0;
        $avgSpentValue = $totalClients > 0 ? $totalRevenue / $totalClients : 0;

        $stats = [
            'totalClients' => $totalClients,
            'activeClients' => $activeClients,
            'avgOrders' => $avgOrders,
            'avgSpent' => '$' . number_format($avgSpentValue, 2),
        ];

        return Inertia::render('Admin/Clients_Admin', [
            'clients' => $clients,
            'stats' => $stats,
            'search' => $request->search,
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Create_Client');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
        ]);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'email_verified_at' => now(), // Auto-verificar para evitar problemas de login
        ]);

        return redirect()->route('admin.clients.index')
            ->with('success', 'Cliente creado exitosamente.');
    }

    public function show(User $client)
    {
        // Cargar pedidos con la relación de detalles (o al menos conteo)
        $orders = Pedido::where('user_id', $client->id)
            ->withCount('detalles') // Para saber cuántos items tiene
            ->orderBy('pedido_id', 'desc')
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->pedido_id,
                    'created_at' => $order->created_at->toIso8601String(),
                    'total' => $order->total,
                    'estado' => $order->estado,
                    'items_count' => $order->detalles_count,
                ];
            });

        return Inertia::render('Admin/Show_Edit', [
            'client' => $client->only(['id', 'name', 'email', 'rol', 'stripe_id', 'pm_type', 'pm_last_four', 'trial_ends_at', 'created_at']),
            'orders' => $orders,
        ]);
    }

    public function update(Request $request, User $client)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($client->id)],
            // 'rol' => ['required', Rule::in(['admin', 'cliente'])],
            // La contraseña es opcional (nullable) al editar
            'password' => 'nullable|string|min:8|confirmed',
        ]);

        // Lógica para actualizar campos
        $client->name = $validated['name'];
        $client->email = $validated['email'];

        // Solo actualizamos la contraseña si el usuario escribió una nueva
        if (!empty($validated['password'])) {
            $client->password = Hash::make($validated['password']);
        }

        $client->save();

        // Redirigir de vuelta a la misma vista (SHOW) porque es donde estamos editando
        return redirect()->route('admin.clients.show', $client)
            ->with('success', 'Datos actualizados correctamente.');
    }


    public function destroy(User $client)
    {
        try {
            if ($client->rol === 'admin') {
                return back()->with('error', 'No se puede eliminar un usuario administrador.');
            }

            $client->delete();

            return redirect()->route('admin.clients.index')
                ->with('success', 'Cliente ' . $client->name . ' eliminado correctamente.');

        } catch (\Exception $e) {
            return back()->with('error', 'Error al eliminar el cliente: ' . $e->getMessage());
        }
    }
}