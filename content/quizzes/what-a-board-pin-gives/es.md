## title

Lo que da el pin de una placa

## summary

Cada placa tiene un pin de alimentación con una tensión fija. Calcula lo que le da a un LED.

## question:uno-5v-current

El pin 5V de una placa tipo Uno alimenta una resistencia de 330 Ω y un LED rojo, que cae unos 2 V. ¿Qué corriente circula?

## explain:uno-5v-current

La resistencia toma 5 V − 2 V = 3 V. Entonces 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

El pin 5V de una placa tipo Mega alimenta una resistencia de 330 Ω y un LED. ¿Qué tensión hay en el pin 5V?

## explain:mega-5v-pin

El regulador de la placa mantiene el pin en 5 V. El LED toma algo de corriente, pero el regulador es lo bastante fuerte para que la tensión siga en 5 V.

## question:pico-w-3v3-current

El pin 3V3 de una placa tipo Pico W alimenta una resistencia de 220 Ω y un LED rojo, que cae unos 1,7 V. ¿Qué corriente circula?

## explain:pico-w-3v3-current

La resistencia toma 3,3 V − 1,7 V = 1,6 V. Entonces 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

El pin 3V3 de una placa tipo ESP32-S3 alimenta una resistencia de 220 Ω y un LED. ¿Qué tensión hay en el pin 3V3?

## explain:esp32-s3-3v3-pin

Esta placa funciona a 3,3 V, no a 5 V. Su regulador mantiene el pin 3V3 en 3,3 V mientras el LED brilla.

## question:esp32-3v3-current

El pin 3V3 de una placa tipo ESP32 alimenta una resistencia de 100 Ω y un LED rojo, que cae unos 1,8 V. ¿Qué corriente circula?

## explain:esp32-3v3-current

La resistencia toma 3,3 V − 1,8 V = 1,5 V. Entonces 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Una placa estilo Pro Mini no tiene conector USB, así que un adaptador USB-serie (con su puente en 5 V) se conecta a sus pines VCC y GND. El pin VCC de la placa también alimenta una resistencia de 330 Ω y un LED rojo. ¿Qué tensión hay en el pin VCC?

## explain:pro-mini-adapter-vcc

El adaptador convierte el USB del ordenador en la alimentación de la placa y en su Serial. Su pin VCC pasa los 5 V del USB, así que el VCC de la placa está a unos 5 V mientras el LED brilla. La placa no lleva el chip USB para ser pequeña, y conectas el adaptador cuando lo necesitas.
