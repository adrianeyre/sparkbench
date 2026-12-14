<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Esquiva obstáculos

## summary

Conecta el sensor ultrasónico del robot a la placa, para que su programa pueda pararlo antes de chocar con una pared.

## complete

Tu robot se paró antes de la pared sin tocarla. El programa envía un pulso al sensor unas cincuenta veces por segundo. Cuando el eco dice que algo está a menos de 20 cm, se para y gira para alejarse.

## step:add-echo-resistor

El Cable **Eco** del sensor debe llegar al pin 11 de la placa a través de una **resistencia**. La resistencia protege el pin si algo sale mal. Pon la resistencia donde lo muestra la pista fantasma.

## step:stop-in-time

Abre la **Arena** y pulsa **Ejecutar**. El robot avanza hacia la pared. Debe pararse en la zona de meta, a unos 20 cm de la pared, sin tocarla nunca. Luego gira para alejarse.

## tip:stop-in-time

Elige **Arena** encima del Banco y pulsa **Ejecutar**. Si ejecutas en el Banco, el robot está levantado sobre un soporte y no puede moverse. Si te pasa, pulsa **Reiniciar** y vuelve a ejecutar en la Arena.

## hint:needs-resistor

Añade una resistencia desde el cajón de piezas.

## hint:echo-not-joined

La resistencia debe unir el Cable Eco del sensor con el pin 11 de la placa. Ponla donde lo muestra la pista fantasma.

## hint:missed-stop-zone

El robot no se paró en la zona de meta. Comprueba que ejecutaste en la Arena.

## hint:hit-the-wall

El robot tocó la pared. Sin eco, el programa no sabe a qué distancia está la pared. Comprueba que la resistencia une el Cable Eco con el pin 11.

## deeper:speed-of-sound

El sonido viaja a unos 343 metros por segundo, o 0.0343 cm por microsegundo. El pulso va hasta la pared y vuelve, así que la distancia es el tiempo del eco × 0.0343 ÷ 2. Es lo mismo que el tiempo del eco ÷ 58, que es como lo calcula el programa.
