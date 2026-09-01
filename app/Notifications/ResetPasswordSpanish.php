<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword as ResetPasswordBase;
use Illuminate\Notifications\Messages\MailMessage;

class ResetPasswordSpanish extends ResetPasswordBase
{
    /**
     * Get the reset password notification mail message for the given URL.
     *
     * @param  string  $url
     * @return \Illuminate\Notifications\Messages\MailMessage
     */
    protected function buildMailMessage($url)
    {
        return (new MailMessage)
            ->subject('Restablecer tu contraseña - Ford Zapata')
            ->greeting('¡Hola!')
            ->line('Recibiste este correo porque se solicitó un restablecimiento de contraseña para tu cuenta en Ford Zapata.')
            ->action('Restablecer Contraseña', $url)
            ->line('Este enlace para restablecer la contraseña caducará en ' . config('auth.passwords.' . config('auth.defaults.passwords') . '.expire') . ' minutos.')
            ->line('Si no solicitaste un restablecimiento de contraseña, puedes ignorar este mensaje; tu cuenta permanecerá segura.')
            ->salutation('Atentamente, Equipo Ford Zapata');
    }
}
