<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <title>Recibo de Compra - Ord #{{ $order->pedido_id }}</title>
    <style>
        body {
            font-family: sans-serif;
            font-size: 13px;
            color: #1f2937;
        }

        .header {
            width: 100%;
            border-bottom: 2px solid #DF0A22;
            padding-bottom: 16px;
            margin-bottom: 20px;
        }

        .header table {
            width: 100%;
        }

        .logo {
            max-height: 48px;
        }

        .title {
            text-align: right;
            font-size: 20px;
            font-weight: bold;
            color: #DF0A22;
            text-transform: uppercase;
            letter-spacing: 0.5px;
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
            background-color: #f8fafc;
            border-left: 3px solid #DF0A22;
            padding: 6px 8px;
            margin-bottom: 10px;
            font-size: 11px;
            text-transform: uppercase;
            color: #4b5563;
        }

        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }

        .items-table th {
            background-color: #DF0A22;
            color: white;
            padding: 8px 10px;
            text-align: left;
            font-size: 11px;
            text-transform: uppercase;
        }

        .items-table td {
            border-bottom: 1px solid #e5e7eb;
            padding: 8px 10px;
        }

        .total-row td {
            font-weight: bold;
            font-size: 15px;
            border-top: 2px solid #DF0A22;
            color: #DF0A22;
        }

        .footer {
            position: fixed;
            bottom: 0;
            width: 100%;
            text-align: center;
            font-size: 10px;
            color: #6b7280;
            border-top: 1px solid #e5e7eb;
            padding-top: 10px;
        }
    </style>
</head>

<body>
    <div class="header">
        <table>
            <tr>
                <td>
                    <img src="{{ public_path('motorcraft-vector-logo.png') }}" class="logo" alt="Motorcraft">
                    <div style="font-size: 10px; color: #6b7280; margin-top: 4px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">
                        Refacciones Originales · Ford Zapata Pachuca
                    </div>
                </td>
                <td class="title">
                    Comprobante de Compra
                    <div style="font-size: 12px; color: #4b5563; font-weight: normal; margin-top: 4px;">
                        Pedido #{{ $order->pedido_id }}
                    </div>
                </td>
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
                <strong>No. Pedido:</strong> #{{ $order->pedido_id }}<br>
                <strong>Fecha:</strong> {{ $order->created_at->format('d/m/Y H:i') }}<br>
                <strong>Estado:</strong> {{ ucfirst($order->estado) }}
            </td>
        </tr>
    </table>

    @if($order->direccion)
        <div class="section-title">Dirección de Entrega</div>
        <p style="font-size: 12px; color: #374151; margin-top: 4px;">
            {{ $order->direccion->calle }} {{ $order->direccion->numero_interior ?? '' }}<br>
            {{ $order->direccion->colonia }}, {{ $order->direccion->municipio }}, {{ $order->direccion->estado }}<br>
            C.P. {{ $order->direccion->codigo_postal }}
        </p>
    @endif

    <div class="section-title">Productos Motorcraft</div>
    <table class="items-table">
        <thead>
            <tr>
                <th>Producto</th>
                <th style="text-align: center;">Cant.</th>
                <th style="text-align: right;">Precio Unit.</th>
                <th style="text-align: right;">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach($order->detalles as $detalle)
                <tr>
                    <td>{{ $detalle->producto->nombre ?? 'Producto ("' . $detalle->producto_id . '") eliminado' }}</td>
                    <td style="text-align: center;">{{ $detalle->cantidad }}</td>
                    <td style="text-align: right;">${{ number_format($detalle->precio_unitario, 2) }}</td>
                    <td style="text-align: right;">${{ number_format($detalle->cantidad * $detalle->precio_unitario, 2) }}</td>
                </tr>
            @endforeach
            <tr class="total-row">
                <td colspan="3" style="text-align: right;">Total Pagado:</td>
                <td style="text-align: right;">${{ number_format($order->total, 2) }} MXN</td>
            </tr>
        </tbody>
    </table>

    <div class="footer">
        <p>Gracias por tu compra en Ford Zapata Pachuca · Refacciones Originales Motorcraft.<br>
            Este documento es un comprobante de venta. Si requieres factura fiscal (CFDI), contáctanos con tu RFC a través del asistente virtual en nuestro sitio web.</p>
    </div>
</body>

</html>