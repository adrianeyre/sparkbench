## title

Elige un sensor de sonido

## summary

Un módulo sensor de sonido sube su salida cuando oye un ruido fuerte. Úsalo para encender un LED con una palmada.

## complete

Tu luz de palmada funciona. El micrófono del módulo escucha, y OUT sube cuando el sonido supera su nivel. El LED se enciende mientras OUT está alto. Un sensor de golpes está hecho para oír un golpe en una superficie y en cambio tira su salida hacia abajo, así que su LED iría al revés.

## step:add-module

Añade un módulo **sensor de sonido**. Sirve el **Sensor de sonido** o el **Módulo sensor de sonido grande**. Su VCC va junto al cable rojo, su GND junto al cable negro y su OUT junto a la resistencia de 330 Ω. Pulsa **Ejecutar**. La sala está en silencio, así que el LED sigue apagado.

## step:clap

Selecciona el módulo y baja el **Silencio** al 10 %, como si alguien diera una palmada. El LED se enciende.

## tip:clap

Selecciona el módulo y luego desliza el **Silencio** hacia abajo mientras el circuito funciona.

## hint:needs-module

Arrastra un módulo **sensor de sonido** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:vcc-not-to-plus

El VCC del módulo debe compartir columna con el cable rojo.

## hint:gnd-not-to-minus

El GND del módulo debe compartir columna con el cable negro.

## hint:out-not-to-led

El OUT del módulo debe compartir columna con la resistencia de 330 Ω.

## hint:led-dark

El LED está encendido, pero la sala está en silencio. Comprueba que OUT no esté unido al cable rojo.

## hint:led-lit-early

El LED está encendido, pero la sala está en silencio. Comprueba que OUT no esté unido al cable rojo.

## hint:led-lit

La corriente del LED todavía no es la correcta.

## hint:too-quiet

El LED sigue apagado. Selecciona el módulo y baja el **Silencio** al 10 %.

## deeper:sensitivity-dial

Un módulo de sonido real tiene un pequeño dial que fija lo fuerte que tiene que ser un sonido. Aquí el estímulo **Silencio** representa el nivel de sonido: poco silencio significa mucho ruido. El sensor de sonido conmuta al 40 %, el grande al 60 % y el sensor de golpes al 20 %.
