## title

Servos en una placa controladora

## summary

Un PCA9685 genera los pulsos de hasta 16 servos con solo dos cables I2C. Añade uno y luego un servo continuo.

## complete

La placa solo habla con el PCA9685 por dos cables. El PCA9685 genera entonces los pulsos del servo. Un servo normal va al ángulo que dice su pulso. Un servo continuo usa el mismo pulso como velocidad: 1,5 ms lo detiene, más largo gira en un sentido, más corto gira en el otro.

## step:add-driver

Añade un **controlador PCA9685**. Sus pines SDA y SCL van a los pines A4 y A5 de la placa. Su VCC va a 5V de la placa y su GND junto al cable negro. Su pin V+ va junto al cable rojo: los servos toman su energía de V+. Su pin PWM0 va a la pata de señal del servo.

## step:add-wheel

Añade un **servo continuo**. Su pata de señal va al pin **PWM1** del controlador. Su pata roja va junto al cable rojo y su pata oscura junto al cable negro. Pulsa **Ejecutar**: el servo oscila, y la rueda gira, luego se detiene.

## hint:needs-driver

Arrastra un **controlador PCA9685** del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:sda-not-on-pin

El SDA del controlador debe compartir columna con el pin A4 de la placa.

## hint:scl-not-on-pin

El SCL del controlador debe compartir columna con el pin A5 de la placa.

## hint:vplus-not-to-plus

El V+ del controlador debe compartir columna con el cable rojo.

## hint:pwm0-not-on-servo

El PWM0 del controlador debe compartir columna con la pata de señal del servo.

## hint:needs-wheel

Arrastra un **servo continuo** del cajón de **Piezas**.

## hint:signal-not-on-pwm1

La pata de señal de la rueda debe compartir columna con el PWM1 del controlador.

## hint:wheel-not-to-plus

La pata de alimentación de la rueda debe compartir columna con el cable rojo.

## hint:wheel-current

El servo continuo aún no consume la corriente correcta.

## hint:wheel-still

La rueda no gira. Comprueba sus tres patas: señal a PWM1, alimentación a rojo, masa a negro.

## deeper:two-wires

I2C es una forma de que los chips hablen por dos cables, SDA para los datos y SCL para el reloj. El PCA9685 escucha en una dirección, aquí 0x40. La placa le dice qué ancho de pulso generar en cada uno de sus 16 canales. Esto libera los pines de la propia placa.

## deeper:continuous-servo

Dentro de un servo continuo se ha cortado la realimentación de su posición. No puede encontrar un ángulo. Así que el pulso fija la velocidad: 1,5 ms es parada, 2 ms es velocidad máxima en un sentido y 1 ms es velocidad máxima en el otro.
