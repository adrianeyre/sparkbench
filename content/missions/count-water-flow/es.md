## title

Contar el caudal de agua

## summary

La pequeña rueda de un sensor de caudal de agua da un pulso por cada vuelta. Una placa cuenta los pulsos para hallar el caudal.

## complete

Tu caudalímetro funciona. El agua hace girar una rueda en el YF-S201, y un sensor interior da un pulso por cada vuelta. La placa cuenta los pulsos con una interrupción en el pin 2. Da 7,5 pulsos por segundo por cada litro por minuto, así que la placa divide para mostrar el caudal.

## step:add-led

El **sensor de caudal de agua (YF-S201)** ya está en el Banco, conectado a la placa: OUT a **D2**. Añade un **LED** rojo y una resistencia de 220 Ω para mostrar que el agua fluye. La resistencia va desde el pin **D13** de la placa hasta la pata larga del LED. La pata corta va junto al cable negro.

## step:turn-on-the-tap

Pulsa **Ejecutar** y abre el **Monitor Serie**. Selecciona el sensor y sube el **Caudal de agua** a 6 L/min. La placa muestra el caudal y el LED se enciende mientras corre el agua.

## tip:turn-on-the-tap

Pulsa **Ejecutar**, luego selecciona el sensor y sube el **Caudal de agua**.

## hint:needs-led

Arrastra un **LED** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:out-not-on-d2

El cable OUT del sensor debe llegar al pin **D2** de la placa. Ya está conectado: no lo muevas.

## hint:led-not-on-d13

La resistencia y el LED deben formar una cadena desde el pin **D13** de la placa hasta el cable negro. La pata larga del LED mira hacia la resistencia.

## hint:no-flow

La placa aún no ha contado 6 L/min. Pulsa **Ejecutar** y espera unos segundos.

## hint:led-lit

La corriente del LED aún no es correcta.

## hint:tap-closed

El LED está apagado. Selecciona el sensor y sube el **Caudal de agua** mientras el Circuito funciona.

## deeper:hall-wheel

Un imán va en la rueda dentro del sensor. Un chip de efecto Hall lo siente pasar una vez por vuelta y da un pulso. Contar pulsos es trabajo para una interrupción: la placa deja un momento lo que está haciendo para sumar uno.
