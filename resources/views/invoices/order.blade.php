<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <title>Recibo de Compra - Ord #{{ $order->pedido_id }}</title>
    <style>
        body {
            font-family: sans-serif;
            font-size: 14px;
            color: #333;
        }

        .header {
            width: 100%;
            border-bottom: 2px solid #003399;
            padding-bottom: 20px;
            margin-bottom: 20px;
        }

        .header table {
            width: 100%;
        }

        .logo {
            max-height: 80px;
        }

        .title {
            text-align: right;
            font-size: 24px;
            font-weight: bold;
            color: #003399;
        }

        .info-table {
            width: 100%;
            margin-bottom: 20px;
        }

        .info-table td {
            vertical-align: top;
            padding: 5px;
        }

        .section-title {
            font-weight: bold;
            background-color: #f0f0f0;
            padding: 5px;
            margin-bottom: 10px;
        }

        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }

        .items-table th {
            background-color: #003399;
            color: white;
            padding: 10px;
            text-align: left;
        }

        .items-table td {
            border-bottom: 1px solid #ddd;
            padding: 10px;
        }

        .total-row td {
            font-weight: bold;
            font-size: 16px;
            border-top: 2px solid #003399;
        }

        .footer {
            position: fixed;
            bottom: 0;
            width: 100%;
            text-align: center;
            font-size: 10px;
            color: #666;
            border-top: 1px solid #ddd;
            padding-top: 10px;
        }
    </style>
</head>

<body>
    <div class="header">
        <table>
            <tr>
                <td>
                    <!-- Adjust paths as needed based on where images are found -->
                    <img src="{{ public_path('images/logoFord.jpg') }}" class="logo" alt="Ford">
                    &nbsp;&nbsp;
                    <span style="font-size: 20px; font-weight: bold; vertical-align: middle;">|</span>
                    &nbsp;&nbsp;
                    <span
                        style="font-size: 20px; font-weight: bold; color: #d52b1e; vertical-align: middle;">AutoZone</span>
                </td>
                <td class="title">Recibo de Compra</td>
            </tr>
        </table>
    </div>

    <table class="info-table">
        <tr>
            <td width="50%">
                <div class="section-title">Información del Cliente</div>
                <strong>Nombre:</strong>
                {{ $order->direccion ? $order->direccion->nombre_contacto : ($order->user->name ?? 'Invitado') }}<br>
                <strong>Email:</strong> {{ $order->user->email ?? 'N/A' }}<br>
                <strong>Teléfono:</strong> {{ $order->direccion->telefono_contacto ?? 'N/A' }}
            </td>
            <td width="50%">
                <div class="section-title">Detalles del Pedido</div>
                <strong>ID Pedido:</strong> #{{ $order->pedido_id }}<br>
                <strong>Fecha:</strong> {{ $order->created_at->format('d/m/Y H:i') }}<br>
                <strong>Estado:</strong> {{ ucfirst($order->estado) }}
            </td>
        </tr>
    </table>

    @if($order->direccion)
        <div class="section-title">Dirección de Envío</div>
        <p>
            {{ $order->direccion->calle }} {{ $order->direccion->numero_interior ?? '' }}<br>
            {{ $order->direccion->colonia }}<br>
            {{ $order->direccion->municipio }}, {{ $order->direccion->estado }}<br>
            CP: {{ $order->direccion->codigo_postal }}
        </p>
    @endif

    <div class="section-title">Productos</div>
    <table class="items-table">
        <thead>
            <tr>
                <th>Producto</th>
                <th>Cant.</th>
                <th>Precio Unit.</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach($order->detalles as $detalle)
                <tr>
                    <td>{{ $detalle->producto->nombre ?? 'Producto ("' . $detalle->producto_id . '") eliminado' }}</td>
                    <td>{{ $detalle->cantidad }}</td>
                    <td>${{ number_format($detalle->precio_unitario, 2) }}</td>
                    <td>${{ number_format($detalle->cantidad * $detalle->precio_unitario, 2) }}</td>
                </tr>
            @endforeach
            <tr class="total-row">
                <td colspan="3" style="text-align: right;">Total:</td>
                <td>${{ number_format($order->total, 2) }}</td>
            </tr>
        </tbody>
    </table>

    <div class="footer">
        <p>Gracias por tu compra en Ford Zapata Pachuca en colaboración con AutoZone.<br>
            Este documento es un comprobante de venta, no es una factura fiscal.</p>
    </div>
</body>

</html>