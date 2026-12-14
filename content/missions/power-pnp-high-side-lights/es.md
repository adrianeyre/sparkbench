## title

Luces con PNP de potencia en el lado alto

## summary

Un transistor PNP de potencia conmuta cargas desde el lado +. Usa uno para encender dos LED a la vez.

## complete

Tus luces funcionan. La base se mantiene en alto, así que empiezan apagadas. El botón tira de la base hacia abajo, y el transistor PNP de potencia deja pasar corriente de + a los dos LED. Un TIP32C, un TIP42C o un BD140 harían este trabajo.

## step:add-pnp

Añade un **transistor PNP de potencia**. Un **TIP32C** es un buen comienzo. Un **TIP42C** o **BD140** también sirve. Su emisor (E) va al cable rojo. Su base (B) va entre las dos resistencias de 4,7 kΩ. Su colector (C) va donde se juntan las dos resistencias de 470 Ω. Pulsa **Ejecutar**. Los LED siguen apagados.

## step:add-button

Añade un **pulsador** desde la resistencia inferior de 4,7 kΩ hasta el cable negro. Pulsa **Ejecutar** y manténlo con **Mantener pulsado**. Los dos LED se encienden.

## hint:needs-pnp

Arrastra un transistor PNP de potencia desde el cajón **Piezas**. Un TIP32C es una buena elección.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:emitter-not-to-plus

El emisor (E) de un PNP va a +. Ponlo en la columna del cable rojo.

## hint:base-not-to-divider

La base (B) debe compartir columna con el punto entre las dos resistencias de 4,7 kΩ.

## hint:collector-not-to-leds

El colector (C) debe compartir columna con las resistencias de 470 Ω de los LED.

## hint:led-on-too-soon

Los LED están encendidos antes de pulsar el botón. Revisa las patas: emisor a +, base a las resistencias.

## hint:needs-button

Arrastra un pulsador desde el cajón **Piezas**.

## hint:led-current

La corriente del LED aún no es correcta.

## hint:led-off

Los LED están apagados. Mantén el botón con **Mantener pulsado**.

## deeper:complementary

Un NPN de potencia y un PNP de potencia son un **par complementario**: el TIP31C y el TIP32C, el TIP41C y el TIP42C, el BD139 y el BD140. Uno conmuta en el lado − y el otro en el lado +. Júntalos y un circuito puede empujar corriente hacia fuera y tirar de ella de vuelta.
