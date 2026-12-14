## title

Elige un sensor de movimiento

## summary

Un PIR o un mini PIR sube su salida cuando algo caliente se mueve cerca. Enciende un LED con él.

## complete

Tu luz de movimiento funciona. Cuando nada se mueve, el pin OUT del módulo se queda en bajo. Cuando alguien llega al alcance, OUT sube y el LED se enciende. Un PIR detecta el calor de un cuerpo que se mueve.

## step:add-module

Añade un módulo **sensor de movimiento**. Sirven el **Sensor de movimiento PIR** o el **Mini sensor PIR**. Su VCC va junto al cable rojo, su GND junto al cable negro y su OUT junto a la resistencia de 330 Ω. Pulsa **Ejecutar**. No hay nadie cerca, así que el LED sigue apagado.

## step:someone-comes

Selecciona el módulo y baja la **Distancia al obstáculo** a 100 cm, como si alguien se acercara. El LED se enciende.

## tip:someone-comes

Selecciona el módulo y luego desliza la **Distancia al obstáculo** hacia abajo mientras el Circuito funciona.

## hint:needs-module

Arrastra un módulo **sensor de movimiento** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:vcc-not-to-plus

El VCC del módulo debe compartir columna con el cable rojo.

## hint:gnd-not-to-minus

El GND del módulo debe compartir columna con el cable negro.

## hint:out-not-to-led

El OUT del módulo debe compartir columna con la resistencia de 330 Ω.

## hint:led-dark

El LED está encendido, pero no hay nadie cerca. Comprueba que OUT no esté unido al cable rojo.

## hint:led-lit-early

El LED está encendido, pero no hay nadie cerca. Comprueba que OUT no esté unido al cable rojo.

## hint:led-lit

La corriente del LED aún no es correcta.

## hint:nobody-near

El LED sigue apagado. Selecciona el módulo y baja la **Distancia al obstáculo** a 100 cm.

## deeper:three-kinds

Un sensor PIR (infrarrojo pasivo) vigila si un cuerpo caliente se mueve por su campo de visión. El mini PIR hace lo mismo en una carcasa más pequeña. El módulo de radar RCWL-0516 es distinto: emite ondas de radio y escucha el movimiento en lo que rebota, así que ve a través de paredes finas y plástico, algo que un PIR no puede.
