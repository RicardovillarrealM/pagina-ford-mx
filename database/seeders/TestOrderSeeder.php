<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Product;
use App\Models\Direccion;
use App\Models\Pedido;
use App\Models\DetallePedido;

class TestOrderSeeder extends Seeder
{
    public function run()
    {
        $user = User::first();
        if (!$user) {
            $user = User::factory()->create([
                'name' => 'Cliente Pruebas',
                'email' => 'cliente@prueba.com',
                'password' => bcrypt('password')
            ]);
        }

        $product = Product::first();
        // Fallback if no product exists (unlikely given the specific request but good for robustness)
        if (!$product) {
            $this->command->error("No hay productos en la base de datos.");
            return;
        }

        $address = Direccion::where('user_id', $user->id)->first();
        if (!$address) {
            $address = Direccion::create([
                'user_id' => $user->id,
                'nombre_contacto' => $user->name,
                'calle' => 'Calle Falsa 123',
                // 'numero_exterior' => '123', // Column does not exist
                'colonia' => 'Centro',
                'municipio' => 'Ciudad de Prueba',
                'ciudad' => 'Ciudad de Prueba',
                'estado' => 'CDMX',
                'codigo_postal' => '12345',
                'telefono_contacto' => '5551234567',
                'referencias' => 'Casa azul'
            ]);
        }

        $order = Pedido::create([
            'user_id' => $user->id,
            'direccion_id' => $address->direccion_id,
            'total' => $product->precio,
            'estado' => 'pagado', // Critical for it to show up in "Envíos"
            'stripe_payment_intent_id' => 'pi_test_123',
            'stripe_charge_id' => 'ch_test_123'
        ]);

        DetallePedido::create([
            'pedido_id' => $order->pedido_id,
            'producto_id' => $product->producto_id,
            'cantidad' => 1,
            'precio_unitario' => $product->precio
        ]);

        $this->command->info("Pedido de prueba creado con ID: " . $order->pedido_id);
    }
}
