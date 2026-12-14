## title

Ache a falha da placa

## summary

Cada placa acende um LED a partir do próprio pino de 3,3 V ou 5 V. Descubra o que está errado.

## question:uno-led-backwards

Uma placa estilo Uno alimenta um LED pelo pino 5V. O LED continua apagado. Por quê?

## hint:uno-led-backwards

Veja em que sentido o LED está colocado.

## explain:uno-led-backwards

Um LED só deixa a corrente passar num sentido. A perna longa (o ânodo) precisa ficar voltada para o pino 5V. Vire o LED e ele acende.

## question:pico-w-loose-resistor

Uma placa estilo Pico W alimenta um LED pelo pino 3V3. O LED continua apagado. O que está errado?

## hint:pico-w-loose-resistor

Olhe para onde vão as pernas do resistor.

## explain:pico-w-loose-resistor

Uma perna do resistor está numa coluna sozinha, então não liga nada. Com um buraco no circuito, não passa corrente. Empurre a perna para a mesma coluna do fio do pino 3V3.

## question:esp32-s3-tiny-resistor

Uma placa estilo ESP32-S3 alimenta um LED verde pelo pino 3V3 através de um resistor minúsculo. O que dá errado?

## hint:esp32-s3-tiny-resistor

Quanta resistência o LED tem para limitar a corrente dele?

## explain:esp32-s3-tiny-resistor

Um resistor de 1 Ω quase não limita a corrente. O LED puxa muito mais do que aguenta e queima. Algumas centenas de ohms o mantêm seguro.

## question:nodemcu-led-short

Uma placa estilo NodeMCU alimenta um LED pelo pino 3V3. O LED continua apagado. O que está errado?

## hint:nodemcu-led-short

Olhe para as pernas do LED.

## explain:nodemcu-led-short

A perna curta do LED está numa coluna sozinha, então não liga nada e o circuito está interrompido. Empurre-a para a mesma coluna do fio GND da placa.
