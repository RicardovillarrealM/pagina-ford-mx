<!DOCTYPE html>
<html>

<head>
    <title>Tu pedido ha sido enviado</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
        }

        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }

        .header {
            background-color: #003478;
            color: white;
            padding: 20px;
            text-align: center;
        }

        .content {
            padding: 20px;
            border: 1px solid #ddd;
        }

        .footer {
            text-align: center;
            font-size: 12px;
            color: #777;
            margin-top: 20px;
        }

        .button {
            display: inline-block;
            background-color: #003478;
            color: white;
            padding: 10px 20px;
            text-decoration: none;
            border-radius: 5px;
            margin-top: 20px;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="header">
            <h1>¡Tu pedido va en camino!</h1>
        </div>
        <div class="content">
            <p>Hola
                <strong>{{ $pedido->direccion ? $pedido->direccion->nombre_contacto : $pedido->user->name }}</strong>,
            </p>

            <p>Tenemos buenas noticias. Tu pedido <strong>#ORD-{{ $pedido->pedido_id }}</strong> ha sido procesado y
                enviado.</p>

            @if($mensaje)
                <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #003478; margin: 20px 0;">
                    <strong>Mensaje de la tienda:</strong><br>
                    {!! nl2br(e($mensaje)) !!}
                </div>
            @endif

            <p><strong>Detalles del envío:</strong></p>
            <ul>
                @if($courier)
                    <li><strong>Paquetería:</strong> {{ $courier }}</li>
                @endif
                @if($tracking_number)
                    <li><strong>Número de Guía:</strong> {{ $tracking_number }}</li>
                @endif
            </ul>

            <p>Adjunto a este correo encontrarás la guía de rastreo en formato PDF.</p>

            <p>Gracias por tu compra.</p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Refacciones Ford. Todos los derechos reservados.</p>
        </div>
    </div>
</body>

</html>