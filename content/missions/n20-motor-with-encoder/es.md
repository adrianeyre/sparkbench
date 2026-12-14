## title

Contar las vueltas de un motor

## summary

Un TB6612FNG hace funcionar un pequeño motorreductor N20. Su encoder envía pulsos, así que la placa puede contar vueltas y saber la velocidad.

## complete

El N20 gira y la placa cuenta los pulsos de su encoder. Tres pulsos son una vuelta del motor, y 300 son una vuelta del eje, por la caja reductora de 100 a 1. La placa convierte la cuenta en rpm. Contar vueltas es cómo un robot sabe cuánto ha avanzado.

## step:add-driver

Añade un **controlador TB6612FNG**. Sus Pines AIN1, AIN2, PWMA y STBY van a los pines 7, 8, 5 y 9 de la placa. Su Pin VM va junto al cable rojo, su VCC a 5V de la placa y sus Pines GND junto al cable negro.

## step:add-motor

Añade un **motorreductor N20 con encoder**. Sus dos Pines de motor van a AO1 y AO2 del controlador. Su Pin de encoder C1 va al pin 2 de la placa. Su GND va junto al cable negro y la alimentación del encoder a 5V de la placa. Pulsa **Ejecutar**: el motor gira y el Monitor Serie muestra sus rpm.

## hint:needs-driver

Arrastra un **controlador TB6612FNG** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:ain1-not-on-pin

AIN1 del controlador debe compartir columna con el pin 7 de la placa.

## hint:pwma-not-on-pin

PWMA del controlador debe compartir columna con el pin 5 de la placa.

## hint:stby-not-on-pin

STBY del controlador debe compartir columna con el pin 9 de la placa.

## hint:vm-not-to-plus

VM del controlador debe compartir columna con el cable rojo.

## hint:gnd-not-to-minus

GND del controlador debe compartir columna con el cable negro.

## hint:needs-motor

Arrastra un **motorreductor N20 con encoder** desde el cajón **Piezas**.

## hint:motor-not-on-ao1

M1 del motor debe compartir columna con AO1 del controlador.

## hint:encoder-not-on-pin

C1 del encoder debe compartir columna con el pin 2 de la placa.

## hint:motor-current

El motor aún no recibe la corriente correcta.

## hint:motor-still

El motor no gira. Comprueba que STBY esté conectado: el controlador duerme hasta que STBY pasa a alto.

## deeper:standby-pin

El TB6612FNG tiene un Pin de espera. Mantenido en bajo, apaga ambos motores para ahorrar energía. El Programa sube STBY para despertar el controlador, así que un cable STBY que falta detiene el motor.

## deeper:why-an-encoder

Un motor sin encoder funciona, pero nadie sabe cuánto giró. El encoder da un pulso por cada parte de una vuelta. Cuenta los pulsos y sabrás las vueltas. Dos canales de encoder también te dicen en qué sentido giró.
