## title

Elige un módulo detector

## summary

Un módulo de llama, de línea, de obstáculos IR o reed baja su pin OUT cuando detecta algo. Enciende un LED con él.

## complete

Tu detector funciona. El módulo mantiene OUT en alto mientras no detecta nada, así que el LED no tiene corriente. Cuando detecta algo, baja OUT. Eso deja que la corriente fluya del cable rojo por la resistencia y el LED hacia el módulo. Un módulo sensor de llama, un sensor seguidor de línea, un sensor de obstáculos IR y un módulo interruptor Reed funcionan así. Los módulos de gas, calor, agua, luz y tacto funcionan al revés.

## step:add-module

Añade un **módulo detector**. Un **Módulo sensor de llama** es una buena opción. Un **Sensor seguidor de línea**, un **sensor de obstáculos IR** o un **Módulo interruptor Reed** funcionan igual. Su VCC va junto al cable rojo, su GND junto al cable negro y su OUT junto a la pata corta del LED. Pulsa **Ejecutar**. No detecta nada, así que el LED sigue apagado.

## step:sense-something

Selecciona el módulo y baja la **Distancia al obstáculo** a 10 cm, como si una llama estuviera cerca. El módulo baja OUT y el LED se enciende.

## tip:sense-something

Selecciona el módulo y luego cambia su estímulo mientras el circuito funciona. Para un sensor de llama, baja la **Distancia al obstáculo**.

## hint:needs-module

Arrastra un **módulo detector** del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:vcc-not-to-plus

El VCC del módulo debe compartir columna con el cable rojo.

## hint:gnd-not-to-minus

El GND del módulo debe compartir columna con el cable negro.

## hint:out-not-to-led

El OUT del módulo debe compartir columna con la pata corta del LED.

## hint:led-dark

El LED está encendido, pero el módulo no detecta nada. Comprueba que la pata corta del LED está en OUT, no en el cable negro.

## hint:led-lit-early

El LED está encendido, pero el módulo no detecta nada. Comprueba que la pata corta del LED está en OUT, no en el cable negro.

## hint:led-lit

La corriente del LED aún no es correcta.

## hint:senses-nothing

El LED sigue apagado. Selecciona el módulo y baja la **Distancia al obstáculo** a 10 cm.

## deeper:open-collector-style

Cada módulo tiene una resistencia pequeña que mantiene OUT en alto, y un interruptor que une OUT a masa cuando detecta algo. El LED va entre el cable rojo y OUT, así que solo se enciende cuando el interruptor baja OUT. Los módulos de gas, calor, agua, luz y tacto hacen lo contrario. Mantienen OUT en bajo en reposo y lo suben cuando detectan algo. Para esos, el LED va entre OUT y el cable negro.
