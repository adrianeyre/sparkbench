## title

Elige un búfer séxtuple

## summary

Un búfer séxtuple convierte la tensión de un sensor de luz en un alto o un bajo limpios.

## complete

El búfer convirtió la tensión blanda del sensor de luz en un alto o un bajo firmes. Con luz de día el LED está encendido. El CD4050 y el 74HC4050 copian la entrada a la salida, seis veces.

## step:add-chip

Un sensor de luz (**LDR**) y una resistencia de 10 kΩ crean una tensión que cambia con la luz. Añade un chip **búfer séxtuple** a lo ancho del hueco central, junto al sensor. Sirve cualquiera de los dos: un CD4050 o un 74HC4050.

## step:add-led

Añade una **resistencia** de 330 Ω y un **LED** amarillo desde la salida del chip hasta el lado −. Pulsa **Ejecutar**. Hay luz, así que el LED se enciende.

## hint:needs-gate

Arrastra el chip búfer séxtuple desde el cajón **Piezas** hasta el hueco central.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-led

Arrastra un LED desde el cajón **Piezas**.

## hint:led-off-when-it-should-be-on

El LED está apagado. Comprueba que el chip tenga alimentación y que el LED esté orientado correctamente.

## deeper:buffer

Un búfer no invierte su entrada, como hace una puerta NOT. La copia, pero con una salida fuerte y limpia. Selecciona el LDR y baja su **Nivel de luz**: cuando la tensión cae por debajo del nivel de conmutación del búfer, el LED se apaga de golpe.
