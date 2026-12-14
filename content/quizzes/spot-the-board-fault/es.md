## title

Encuentra el fallo de la placa

## summary

Cada placa enciende un LED desde su propio pin de 3,3 V o 5 V. Encuentra qué falla.

## question:uno-led-backwards

Una placa tipo Uno alimenta un LED desde su pin 5V. El LED sigue apagado. ¿Por qué?

## hint:uno-led-backwards

Comprueba en qué sentido está puesto el LED.

## explain:uno-led-backwards

Un LED solo deja pasar corriente en un sentido. Su pata larga (el ánodo) tiene que mirar al pin 5V. Dale la vuelta y se enciende.

## question:pico-w-loose-resistor

Una placa tipo Pico W alimenta un LED desde su pin 3V3. El LED sigue apagado. ¿Qué falla?

## hint:pico-w-loose-resistor

Mira adónde van las patas de la resistencia.

## explain:pico-w-loose-resistor

Una pata de la resistencia está en una columna ella sola, así que no se une a nada. Con un hueco en el circuito no pasa corriente. Empuja la pata a la misma columna que el cable del pin 3V3.

## question:esp32-s3-tiny-resistor

Una placa tipo ESP32-S3 alimenta un LED verde desde su pin 3V3 a través de una resistencia diminuta. ¿Qué sale mal?

## hint:esp32-s3-tiny-resistor

¿Cuánta resistencia tiene el LED para limitar su corriente?

## explain:esp32-s3-tiny-resistor

Una resistencia de 1 Ω casi no limita la corriente. El LED toma mucho más de lo que aguanta y se quema. Unos pocos cientos de ohmios lo mantienen a salvo.

## question:nodemcu-led-short

Una placa tipo NodeMCU alimenta un LED desde su pin 3V3. El LED sigue apagado. ¿Qué falla?

## hint:nodemcu-led-short

Mira las patas del LED.

## explain:nodemcu-led-short

La pata corta del LED está en una columna ella sola, así que no se une a nada y el circuito está roto. Empújala a la misma columna que el cable GND de la placa.
