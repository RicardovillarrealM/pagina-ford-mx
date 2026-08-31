<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class GuideController extends Controller
{
    /**
     * Catálogo de guías informativas técnicas de refacciones
     */
    private static array $guides = [
        'bujias' => [
            'slug' => 'bujias',
            'categoryName' => 'Bujías',
            'badge' => 'Sistema de Encendido',
            'title' => 'Guía Técnica: Bujías de Encendido Motorcraft & Ford',
            'subtitle' => 'Aprende a diagnosticar el estado de tus bujías, cuándo cambiarlas y cómo optimizar la combustión y rendimiento de combustible de tu motor.',
            'heroGradient' => 'from-orange-500/20 via-amber-500/10 to-transparent',
            'iconColor' => 'text-orange-600 bg-orange-100',
            'iconName' => 'Zap',
            'description' => 'La bujía es el componente encargado de generar la chispa eléctrica de alto voltaje que detona la mezcla de aire y combustible dentro del cilindro. Una bujía en óptimo estado garantiza un arranque instantáneo, máxima potencia y el menor consumo de combustible posible.',
            'symptoms' => [
                [
                    'title' => 'Pérdida de Potencia y Tirones',
                    'desc' => 'Al acelerar o subir pendientes, el motor tiembla o tarda en responder debido a fallas en la detonación (misfires).',
                    'severity' => 'Alta',
                ],
                [
                    'title' => 'Mayor Consumo de Gasolina',
                    'desc' => 'Bujías gastadas queman el combustible de forma incompleta, desperdiciando hasta un 15% - 20% de gasolina.',
                    'severity' => 'Media',
                ],
                [
                    'title' => 'Dificultad de Arranque en Frío',
                    'desc' => 'El motor tarda varias marchas en encender por la mañana o con bajas temperaturas.',
                    'severity' => 'Media',
                ],
                [
                    'title' => 'Humo Negro o Olor a Gasolina Cruda',
                    'desc' => 'El combustible no detonado sale por el escape y puede dañar el convertidor catalítico prematuramente.',
                    'severity' => 'Crítica',
                ],
            ],
            'visualDiagnostics' => [
                [
                    'state' => 'Óptima (Saludable)',
                    'color' => 'Grisáceo o café claro',
                    'meaning' => 'La combustión es perfecta, la temperatura de trabajo es la adecuada y la mezcla aire-combustible está balanceada.',
                    'status' => 'success',
                ],
                [
                    'state' => 'Carbonizada (Negra seca)',
                    'color' => 'Hollín negro aterciopelado',
                    'meaning' => 'Mezcla demasiado rica en gasolina, filtro de aire sucio o trayectos muy cortos frecuentes.',
                    'status' => 'warning',
                ],
                [
                    'state' => 'Manchada de Aceite',
                    'color' => 'Negra brillante y aceitosa',
                    'meaning' => 'Paso de aceite a la cámara de combustión por sellos de válvulas o anillos de pistón desgastados.',
                    'status' => 'danger',
                ],
                [
                    'state' => 'Sobrecalentada / Blanca vidriosa',
                    'color' => 'Blanco brillante o electrodo fundido',
                    'meaning' => 'Rango térmico incorrecto, bujía floja o falla en el sistema de enfriamiento del motor.',
                    'status' => 'danger',
                ],
            ],
            'types' => [
                [
                    'name' => 'Bujías de Cobre / Estándar',
                    'duration' => '20,000 a 30,000 km',
                    'bestFor' => 'Excelente conductividad eléctrica para motores tradicionales.',
                ],
                [
                    'name' => 'Bujías de Platino',
                    'duration' => '50,000 a 60,000 km',
                    'bestFor' => 'Mayor resistencia a la erosión y chispa constante y estable.',
                ],
                [
                    'name' => 'Bujías de Iridio / Doble Iridio Motorcraft',
                    'duration' => '80,000 a 100,000 km',
                    'bestFor' => 'Punta ultrafina de alta precisión recomendada para motores modernos EcoBoost y de alta compresión.',
                ],
            ],
            'tips' => [
                'Al cambiar las bujías, se recomienda realizar una afinación integral: revisa también el filtro de aire, el filtro de gasolina y los cables/bobinas de encendido.',
                'Utiliza siempre bujías con la calibración de agencia (gap) especificada para tu motor para evitar daños en la computadora (PCM).',
                'Instala y aprieta con torquímetro al torque recomendado por el fabricante para no dañar las cuerdas de la cabeza de aluminio.',
            ],
        ],

        'balatas' => [
            'slug' => 'balatas',
            'categoryName' => 'Balatas y Frenos',
            'badge' => 'Seguridad y Frenado',
            'title' => 'Guía Técnica: Balatas y Sistema de Frenos',
            'subtitle' => 'Identifica a tiempo el desgaste de tus frenos, ruidos comunes y cómo asegurar la máxima distancia de detención y seguridad para ti y tu familia.',
            'heroGradient' => 'from-red-500/20 via-rose-500/10 to-transparent',
            'iconColor' => 'text-red-600 bg-red-100',
            'iconName' => 'Disc',
            'description' => 'Las balatas (pastillas de freno) son el elemento principal de fricción que entra en contacto directo con los discos o tambores para detener el vehículo. Mantenerlas en el grosor adecuado es el factor de seguridad activa número uno en cualquier automóvil.',
            'symptoms' => [
                [
                    'title' => 'Chirrido Agudo al Frenar',
                    'desc' => 'El testigo metálico acústico de la balata roza el disco para avisar que queda menos del 15% de material útil.',
                    'severity' => 'Media',
                ],
                [
                    'title' => 'Rechinido Metálico Áspero / Raspado',
                    'desc' => 'La pasta de la balata se consumió por completo y el metal base está rayando el disco de freno.',
                    'severity' => 'Crítica',
                ],
                [
                    'title' => 'Vibración en el Volante o Pedal',
                    'desc' => 'Discos de freno alabeados o deformados por calor excesivo, lo que reduce la eficacia de frenada.',
                    'severity' => 'Alta',
                ],
                [
                    'title' => 'Pedal de Freno Esponjoso o Hundido',
                    'desc' => 'Presencia de aire, humedad o desgaste severo en el líquido de frenos o cilindro maestro.',
                    'severity' => 'Crítica',
                ],
            ],
            'visualDiagnostics' => [
                [
                    'state' => 'Balata Nueva',
                    'color' => 'Grosor de 10 mm a 12 mm',
                    'meaning' => 'Capacidad de disipación térmica y frenado al 100%.',
                    'status' => 'success',
                ],
                [
                    'state' => 'Balata a Medio Uso',
                    'color' => 'Grosor de 5 mm a 7 mm',
                    'meaning' => 'Frenado normal, programar inspección en el siguiente servicio preventivo.',
                    'status' => 'warning',
                ],
                [
                    'state' => 'Balata Límite de Servicio',
                    'color' => 'Grosor menor a 3 mm',
                    'meaning' => 'Riesgo inminente de sobrecalentamiento, cristalización y daño al disco. Requiere cambio urgente.',
                    'status' => 'danger',
                ],
            ],
            'types' => [
                [
                    'name' => 'Balatas Cerámicas Motorcraft',
                    'duration' => '40,000 a 60,000 km',
                    'bestFor' => 'Frenado suave, silencioso y mínima emisión de polvo negro en los rines.',
                ],
                [
                    'name' => 'Balatas Semimetálicas',
                    'duration' => '30,000 a 50,000 km',
                    'bestFor' => 'Excelente disipación de calor para camionetas, pickups (Lobo, Ranger, F-150) y carga pesada.',
                ],
            ],
            'tips' => [
                'Nunca cambies solo las balatas de una sola rueda; siempre deben reemplazarse por pares (ambas delanteras o ambas traseras).',
                'Al instalar balatas nuevas, realiza una rectificación o verificación del espesor mínimo del disco de freno.',
                'Sustituye el líquido de frenos Motorcraft DOT 3 o DOT 4 cada 2 años o 40,000 km para evitar la pérdida de presión hidráulica.',
            ],
        ],

        'aceites' => [
            'slug' => 'aceites',
            'categoryName' => 'Aceites y Lubricantes',
            'badge' => 'Protección del Motor',
            'title' => 'Guía Técnica: Aceites y Lubricantes de Motor',
            'subtitle' => 'Comprende la viscosidad, diferencias entre aceites sintéticos y minerales, y cómo proteger componentes críticos como turbocargadores y árboles de levas.',
            'heroGradient' => 'from-blue-500/20 via-sky-500/10 to-transparent',
            'iconColor' => 'text-blue-600 bg-blue-100',
            'iconName' => 'Droplet',
            'description' => 'El aceite de motor es la sangre de tu automóvil: lubrica cientos de componentes móviles metálicos que giran a miles de revoluciones por minuto, disipa el calor extremo y limpia los sedimentos generados por la combustión.',
            'symptoms' => [
                [
                    'title' => 'Ruido de Punterías o Taqués en Frío',
                    'desc' => 'Sonido de golpeteo metálico al arrancar provocado por aceite degradado que tarda en subir a la cabeza del motor.',
                    'severity' => 'Alta',
                ],
                [
                    'title' => 'Testigo de Presión de Aceite Encendido',
                    'desc' => 'Bajo nivel de lubricante o falla en la bomba de aceite. Detener el motor de inmediato.',
                    'severity' => 'Crítica',
                ],
                [
                    'title' => 'Aceite Negro y Espeso con Grumos',
                    'desc' => 'Aceite que superó su vida útil y perdió sus aditivos detergentes y antidesgaste.',
                    'severity' => 'Alta',
                ],
                [
                    'title' => 'Humo Azulado por el Escape',
                    'desc' => 'Consumo excesivo de lubricante por evaporación o filtración a las cámaras de combustión.',
                    'severity' => 'Crítica',
                ],
            ],
            'visualDiagnostics' => [
                [
                    'state' => 'Aceite Nuevo',
                    'color' => 'Ámbar transparente y fluido',
                    'meaning' => 'Protección total y aditivos al 100%.',
                    'status' => 'success',
                ],
                [
                    'state' => 'Aceite en Uso Normal',
                    'color' => 'Café oscuro / miel tostada',
                    'meaning' => 'Normal; indica que los aditivos detergentes están encapsulando el carbón del motor.',
                    'status' => 'warning',
                ],
                [
                    'state' => 'Aceite Quemado / Degradado',
                    'color' => 'Negro carbón opaco y viscoso',
                    'meaning' => 'Pérdida de propiedades de viscosidad. Requiere cambio inmediato junto con filtro.',
                    'status' => 'danger',
                ],
                [
                    'state' => 'Aspecto Lechoso / Café con Leche',
                    'color' => 'Emulsión beige lechosa',
                    'meaning' => 'Grave: Mezcla de anticongelante con aceite por junta de cabeza rota o enfriador dañado.',
                    'status' => 'danger',
                ],
            ],
            'types' => [
                [
                    'name' => '100% Sintético (Full Synthetic Motorcraft)',
                    'duration' => '10,000 a 15,000 km o 1 año',
                    'bestFor' => 'Motores modernos, motores turbo EcoBoost y máxima protección ante temperaturas extremas.',
                ],
                [
                    'name' => 'Semi-sintético (Synthetic Blend)',
                    'duration' => '7,500 a 10,000 km o 6 meses',
                    'bestFor' => 'Excelente balance costo-beneficio para vehículos de uso diario y mixto.',
                ],
                [
                    'name' => 'Mineral Multigrado (High Mileage)',
                    'duration' => '5,000 km o 6 meses',
                    'bestFor' => 'Motores con más de 100,000 km para acondicionar sellos y reducir fugas leves.',
                ],
            ],
            'tips' => [
                'NUNCA cambies el aceite sin cambiar el filtro de aceite: un filtro sucio contamina el aceite nuevo en los primeros 10 minutos de uso.',
                'Respeta la viscosidad indicada en la tapa del motor (ej. SAE 5W-20, 5W-30 o 0W-20). Usar un aceite más grueso puede tapar los ductos de lubricación fina del árbol de levas.',
                'Revisa el nivel en la bayoneta una vez al mes con el motor frío y en una superficie plana.',
            ],
        ],

        'baterias' => [
            'slug' => 'baterias',
            'categoryName' => 'Baterías y Acumuladores',
            'badge' => 'Sistema Eléctrico',
            'title' => 'Guía Técnica: Baterías y Sistema Eléctrico',
            'subtitle' => 'Descubre cómo medir la salud de tu acumulador, cuándo reemplazarlo y qué tecnologías existen (Estándar vs AGM).',
            'heroGradient' => 'from-yellow-500/20 via-amber-500/10 to-transparent',
            'iconColor' => 'text-yellow-600 bg-yellow-100',
            'iconName' => 'Battery',
            'description' => 'La batería almacena la energía química necesaria para arrancar el motor y suministra energía a todos los módulos electrónicos, luces, sistemas de seguridad y pantalla de infoentretenimiento cuando el alternador no está en marcha.',
            'symptoms' => [
                [
                    'title' => 'Marcha Lenta o Sonido de "Clic Clic"',
                    'desc' => 'El motor gira pesado y lento al dar marcha, o solo se escucha el solenoide haciendo clic.',
                    'severity' => 'Crítica',
                ],
                [
                    'title' => 'Luces Tenues y Pantallas Parpadeantes',
                    'desc' => 'Al encender el aire acondicionado o los faros, la intensidad del tablero disminuye notablemente.',
                    'severity' => 'Media',
                ],
                [
                    'title' => 'Sulfato Blanco o Verdoso en Bornes',
                    'desc' => 'Corrosión por gases ácidos que genera resistencia eléctrica y pérdida de contacto.',
                    'severity' => 'Media',
                ],
                [
                    'title' => 'Carcasa Hinchada o Olor a Azufre',
                    'desc' => 'Sobrecarga del alternador o celdas internas en cortocircuito. Reemplazo urgente por riesgo de fuga ácida.',
                    'severity' => 'Crítica',
                ],
            ],
            'visualDiagnostics' => [
                [
                    'state' => 'Batería con Carga Completa',
                    'color' => '12.6V a 12.8V (Motor apagado)',
                    'meaning' => 'Batería al 100% de capacidad de retención.',
                    'status' => 'success',
                ],
                [
                    'state' => 'Batería con Carga Media',
                    'color' => '12.2V a 12.4V',
                    'meaning' => 'Batería al 50% de capacidad; requiere recarga o revisión de alternador.',
                    'status' => 'warning',
                ],
                [
                    'state' => 'Batería Descargada / Dañada',
                    'color' => 'Menos de 11.9V',
                    'meaning' => 'Celdas sulfatadas o descargadas. No logrará arrancar el motor de forma confiable.',
                    'status' => 'danger',
                ],
            ],
            'types' => [
                [
                    'name' => 'Baterías Motorcraft Libre de Mantenimiento',
                    'duration' => '2 a 4 años',
                    'bestFor' => 'Aleación plomo-calcio de alta durabilidad para vehículos estándar.',
                ],
                [
                    'name' => 'Baterías AGM (Absorbent Glass Mat)',
                    'duration' => '4 a 6 años',
                    'bestFor' => 'Indispensables para autos con tecnología Start-Stop, camionetas y vehículos con alta demanda eléctrica.',
                ],
            ],
            'tips' => [
                'Si tu auto cuenta con sistema Start-Stop o freno regenerativo, debes instalar obligatoriamente una batería AGM y recalibrar el módulo BMS en el escáner.',
                'Limpia los bornes periódicamente con una mezcla de agua y bicarbonato para evitar falsos contactos.',
                'En Ford Zapata Pachuca realizamos la prueba de vida de tu acumulador y sistema de carga en minutos.',
            ],
        ],

        'filtros' => [
            'slug' => 'filtros',
            'categoryName' => 'Filtros Automotrices',
            'badge' => 'Filtración y Pureza',
            'title' => 'Guía Técnica: Los 4 Filtros Vitales de tu Auto',
            'subtitle' => 'Conoce cómo los filtros de Aceite, Aire de Motor, Gasolina y Cabina protegen tu salud y la vida útil de cada sistema de tu automóvil.',
            'heroGradient' => 'from-green-500/20 via-emerald-500/10 to-transparent',
            'iconColor' => 'text-green-600 bg-green-100',
            'iconName' => 'Filter',
            'description' => 'Los filtros son la primera línea de defensa contra partículas contaminantes, polvo, hollín y residuos metálicos. Un filtro limpio asegura aire puro para el motor, combustible libre de sedimentos y cabina libre de alérgenos.',
            'symptoms' => [
                [
                    'title' => 'Filtro de Aire Saturado: Falta de Potencia',
                    'desc' => 'El motor no respira suficiente oxígeno, provocando ahogamiento en aceleraciones y alto consumo de gasolina.',
                    'severity' => 'Media',
                ],
                [
                    'title' => 'Filtro de Gasolina Tapado: Jaloneo en Altas RPM',
                    'desc' => 'Corte de flujo de combustible que fuerza y sobrecalienta la bomba de gasolina.',
                    'severity' => 'Alta',
                ],
                [
                    'title' => 'Filtro de Cabina Sucio: Mal Olor y Poco Aire A/C',
                    'desc' => 'Olor a humedad al encender el aire acondicionado y empañamiento constante del parabrisas.',
                    'severity' => 'Baja',
                ],
                [
                    'title' => 'Filtro de Aceite Saturado: Válvula Bypass Abierta',
                    'desc' => 'Al taparse, el filtro permite el paso de aceite sucio sin filtrar para no dejar al motor sin presión, acelerando el desgaste.',
                    'severity' => 'Crítica',
                ],
            ],
            'visualDiagnostics' => [
                [
                    'state' => 'Filtro de Aceite Motorcraft',
                    'color' => 'Válvula de alivio de silicona y celulosa tratada',
                    'meaning' => 'Retiene partículas microscópicas de hasta 20 micras sin colapsar bajo alta presión.',
                    'status' => 'success',
                ],
                [
                    'state' => 'Filtro de Aire',
                    'color' => 'Papel plisado blanco / amarillo limpio',
                    'meaning' => 'Flujo de aire óptimo para sensores MAF y admisión.',
                    'status' => 'success',
                ],
                [
                    'state' => 'Filtro de Cabina con Carbón Activado',
                    'color' => 'Gris oscuro con capas antibacterianas',
                    'meaning' => 'Neutraliza olores, polen, polvo fino PM2.5 y gases de escape.',
                    'status' => 'success',
                ],
            ],
            'types' => [
                [
                    'name' => 'Filtro de Aceite',
                    'duration' => 'Cada cambio de aceite (5,000 a 10,000 km)',
                    'bestFor' => 'Obligatorio en cada servicio.',
                ],
                [
                    'name' => 'Filtro de Aire de Motor',
                    'duration' => '10,000 a 15,000 km o 1 año',
                    'bestFor' => 'Reemplazar antes si conduces en terracería o zonas con mucho polvo.',
                ],
                [
                    'name' => 'Filtro de Gasolina',
                    'duration' => '20,000 a 30,000 km',
                    'bestFor' => 'Protege la bomba de combustible y los inyectores de alta presión.',
                ],
                [
                    'name' => 'Filtro de Cabina (A/C)',
                    'duration' => '15,000 km o cada año',
                    'bestFor' => 'Mejora la calidad del aire respirable dentro del vehículo.',
                ],
            ],
            'tips' => [
                'Nunca sopletees con aire comprimido un filtro de aire de papel: la presión rompe las microfibras y deja pasar polvo microscópico directo al motor.',
                'Adquiere filtros originales Motorcraft para garantizar el sellado hermético y las dimensiones exactas de la caja de aire.',
            ],
        ],

        'amortiguadores' => [
            'slug' => 'amortiguadores',
            'categoryName' => 'Amortiguadores y Suspensión',
            'badge' => 'Confort y Control',
            'title' => 'Guía Técnica: Amortiguadores y Control de Estabilidad',
            'subtitle' => 'Aprende a detectar desgaste en la suspensión, la prueba del rebote y cómo influye en tu distancia de frenado y confort de viaje.',
            'heroGradient' => 'from-indigo-500/20 via-purple-500/10 to-transparent',
            'iconColor' => 'text-indigo-600 bg-indigo-100',
            'iconName' => 'Activity',
            'description' => 'Los amortiguadores controlan el movimiento de los resortes de la suspensión para mantener las 4 ruedas en contacto permanente con el pavimento. Un amortiguador gastado aumenta la distancia de frenado hasta en 3 metros y compromete la estabilidad en curvas.',
            'symptoms' => [
                [
                    'title' => 'Rebote Excesivo en Topes o Baches',
                    'desc' => 'El auto continúa oscilando 2 o 3 veces después de pasar un reductor de velocidad.',
                    'severity' => 'Alta',
                ],
                [
                    'title' => 'Fuga de Aceite en el Amortiguador',
                    'desc' => 'El cuerpo del amortiguador presenta manchas húmedas de líquido hidráulico debido a sellos rotos.',
                    'severity' => 'Crítica',
                ],
                [
                    'title' => 'Cabeceo Excesivo al Frenar o Acelerar',
                    'desc' => 'La trompa del auto se inclina bruscamente hacia abajo al frenar, perdiendo adherencia en el eje trasero.',
                    'severity' => 'Alta',
                ],
                [
                    'title' => 'Desgaste Irregular en Forma de Olas en Llantas',
                    'desc' => 'Las llantas presentan parches calvos debido a que la rueda va "brincando" sobre el camino.',
                    'severity' => 'Media',
                ],
            ],
            'visualDiagnostics' => [
                [
                    'state' => 'Prueba del Rebote (Bounce Test)',
                    'color' => 'Presión manual en la esquina del auto',
                    'meaning' => 'Empuja con fuerza hacia abajo una esquina del auto y suéltala: debe subir y estabilizarse de inmediato. Si rebota más de una vez, el amortiguador está vencido.',
                    'status' => 'warning',
                ],
                [
                    'state' => 'Inspección Visual de Fugas',
                    'color' => 'Cuerpo del vástago seco vs manchado',
                    'meaning' => 'Cualquier mancha aceitosa significa pérdida de gas/fluido y pérdida total de efectividad amortiguadora.',
                    'status' => 'danger',
                ],
            ],
            'types' => [
                [
                    'name' => 'Amortiguadores Hidráulicos a Gas Motorcraft',
                    'duration' => '60,000 a 80,000 km',
                    'bestFor' => 'Presurizados con nitrógeno para evitar la cavitación del aceite y asegurar un manejo firme y suave.',
                ],
                [
                    'name' => 'Amortiguadores Heavy Duty para Pickups',
                    'duration' => '60,000 a 100,000 km',
                    'bestFor' => 'Vástago reforzado y mayor volumen para Ranger, Lobo y vehículos de trabajo pesado.',
                ],
            ],
            'tips' => [
                'Los amortiguadores SIEMPRE deben cambiarse en pares (ambos delanteros o ambos traseros) para preservar la simetría y estabilidad del vehículo.',
                'Al cambiar amortiguadores, es indispensable realizar alineación y balanceo para evitar desgastes prematuros de llantas.',
                'Revisa también las bases, gomas y cubrepolvos de amortiguador para maximizar la vida del repuesto nuevo.',
            ],
        ],
    ];

    /**
     * Muestra la guía técnica correspondiente al slug
     */
    public function show(string $slug): Response
    {
        $normalizedSlug = strtolower(trim($slug));

        if (!isset(self::$guides[$normalizedSlug])) {
            // Si no existe, redirigir a la primera guía disponible
            $firstSlug = array_key_first(self::$guides);
            return Inertia::render('Guides/Show', [
                'guide' => self::$guides[$firstSlug],
                'allGuides' => array_values(self::$guides),
            ]);
        }

        return Inertia::render('Guides/Show', [
            'guide' => self::$guides[$normalizedSlug],
            'allGuides' => array_values(self::$guides),
        ]);
    }
}
