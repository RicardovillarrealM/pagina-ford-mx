<?php

namespace App\Mail\Transport;

use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mime\MessageConverter;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class BrevoTransport extends AbstractTransport
{
    protected string $key;

    public function __construct(string $key)
    {
        parent::__construct();
        $this->key = $key;
    }

    protected function doSend(SentMessage $message): void
    {
        $email = MessageConverter::toEmail($message->getOriginalMessage());

        $to = [];
        foreach ($email->getTo() as $address) {
            $to[] = [
                'email' => $address->getAddress(),
                'name' => $address->getName() ?: null,
            ];
        }

        $from = $email->getFrom()[0] ?? null;
        $sender = [
            'email' => $from ? $from->getAddress() : (config('mail.from.address') ?: 'ricardovillarrealm85@gmail.com'),
            'name' => $from && $from->getName() ? $from->getName() : (config('mail.from.name') ?: 'Ford Zapata'),
        ];

        $payload = [
            'sender' => $sender,
            'to' => $to,
            'subject' => $email->getSubject(),
        ];

        if ($html = $email->getHtmlBody()) {
            $payload['htmlContent'] = is_resource($html) ? stream_get_contents($html) : (string) $html;
        }

        if ($text = $email->getTextBody()) {
            $payload['textContent'] = is_resource($text) ? stream_get_contents($text) : (string) $text;
        }

        if (empty($payload['htmlContent']) && !empty($payload['textContent'])) {
            $payload['htmlContent'] = nl2br($payload['textContent']);
        }

        $response = Http::withHeaders([
            'api-key' => $this->key,
            'accept' => 'application/json',
            'content-type' => 'application/json',
        ])->timeout(15)->post('https://api.brevo.com/v3/smtp/email', $payload);

        if ($response->failed()) {
            Log::error('Brevo API Mail Error: ' . $response->body());
            throw new \Exception('Error al enviar correo vía Brevo API: ' . $response->body());
        }
    }

    public function __toString(): string
    {
        return 'brevo';
    }
}
