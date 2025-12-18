<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Queue\SerializesModels;

class ShippingLabelSent extends Mailable
{
    use Queueable, SerializesModels;

    public $pedido;
    public $mensaje;
    public $pdfPath;

    /**
     * Create a new message instance.
     */
    public function __construct($pedido, $mensaje, $pdfPath)
    {
        $this->pedido = $pedido;
        $this->mensaje = $mensaje;
        $this->pdfPath = $pdfPath;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Tu pedido ha sido enviado - Guía de Rastreo',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.shipping_label',
            with: [
                'pedido' => $this->pedido,
                'mensaje' => $this->mensaje,
                'tracking_number' => $this->pedido->tracking_number,
                'courier' => $this->pedido->courier,
            ],
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [
            Attachment::fromPath($this->pdfPath)
                ->as('guia-envio-' . $this->pedido->pedido_id . '.pdf')
                ->withMime('application/pdf'),
        ];
    }
}
