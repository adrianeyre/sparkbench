## title

O que o pino de uma placa dá

## summary

Cada placa tem um pino de alimentação com uma tensão fixa. Calcule o que ele dá a um LED.

## question:uno-5v-current

O pino 5V de uma placa estilo Uno alimenta um resistor de 330 Ω e um LED vermelho, que derruba cerca de 2 V. Que corrente flui?

## explain:uno-5v-current

O resistor fica com 5 V − 2 V = 3 V. Então 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

O pino 5V de uma placa estilo Mega alimenta um resistor de 330 Ω e um LED. Qual é a tensão no pino 5V?

## explain:mega-5v-pin

O regulador da placa mantém o pino em 5 V. O LED puxa um pouco de corrente, mas o regulador é forte o bastante para a tensão continuar em 5 V.

## question:pico-w-3v3-current

O pino 3V3 de uma placa estilo Pico W alimenta um resistor de 220 Ω e um LED vermelho, que derruba cerca de 1,7 V. Que corrente flui?

## explain:pico-w-3v3-current

O resistor fica com 3,3 V − 1,7 V = 1,6 V. Então 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

O pino 3V3 de uma placa estilo ESP32-S3 alimenta um resistor de 220 Ω e um LED. Qual é a tensão no pino 3V3?

## explain:esp32-s3-3v3-pin

Esta placa funciona com 3,3 V, não 5 V. O regulador dela mantém o pino 3V3 em 3,3 V enquanto o LED brilha.

## question:esp32-3v3-current

O pino 3V3 de uma placa estilo ESP32 alimenta um resistor de 100 Ω e um LED vermelho, que derruba cerca de 1,8 V. Que corrente flui?

## explain:esp32-3v3-current

O resistor fica com 3,3 V − 1,8 V = 1,5 V. Então 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Uma placa estilo Pro Mini não tem conector USB, então um adaptador USB-serial (com o jumper em 5 V) é ligado aos seus pinos VCC e GND. O pino VCC da placa também alimenta um resistor de 330 Ω e um LED vermelho. Qual é a tensão no pino VCC?

## explain:pro-mini-adapter-vcc

O adaptador transforma o USB do computador na alimentação da placa e na sua Serial. O pino VCC dele repassa os 5 V do USB, então o VCC da placa fica em cerca de 5 V enquanto o LED acende. A placa deixa o chip USB de fora para ser pequena, e você liga o adaptador quando precisa dele.
