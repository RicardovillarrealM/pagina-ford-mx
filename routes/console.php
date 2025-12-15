<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Programar la actualización de estadísticas semanales cada viernes a las 00:00
Schedule::command('stats:update-weekly')
    ->weeklyOn(5, '00:00') // 5 = Viernes (0=Domingo, 1=Lunes, ..., 5=Viernes)
    ->timezone('America/Mexico_City')
    ->name('Actualización de estadísticas semanales')
    ->description('Recalcula las estadísticas de productos añadidos esta semana');
