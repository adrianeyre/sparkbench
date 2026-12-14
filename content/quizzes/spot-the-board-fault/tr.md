## title

Kart arızasını bul

## summary

Her kart, kendi 3,3 V veya 5 V pininden bir LED yakar. Neyin yanlış olduğunu bul.

## question:uno-led-backwards

Uno tarzı bir kart, 5V pininden bir LED'i besliyor. LED karanlık kalıyor. Neden?

## hint:uno-led-backwards

LED'in hangi yöne baktığını kontrol et.

## explain:uno-led-backwards

Bir LED akımı yalnızca tek yönde geçirir. Uzun bacağı (anot) 5V pinine bakmalı. Ters çevir, yanar.

## question:pico-w-loose-resistor

Pico W tarzı bir kart, 3V3 pininden bir LED'i besliyor. LED karanlık kalıyor. Neyin yanlış?

## hint:pico-w-loose-resistor

Direncin bacaklarının nereye gittiğine bak.

## explain:pico-w-loose-resistor

Direncin bir bacağı tek başına bir sütunda, bu yüzden hiçbir şeye bağlanmıyor. Döngüde bir boşluk olunca akım akmaz. Bacağı 3V3 pininin kablosuyla aynı sütuna it.

## question:esp32-s3-tiny-resistor

ESP32-S3 tarzı bir kart, 3V3 pininden yeşil bir LED'i minicik bir dirençle besliyor. Ne ters gider?

## hint:esp32-s3-tiny-resistor

LED'in akımını sınırlamak için ne kadar direnci var?

## explain:esp32-s3-tiny-resistor

1 Ω'luk bir direnç akımı neredeyse hiç sınırlamaz. LED dayanabileceğinden çok daha fazlasını çeker ve yanar. Birkaç yüz ohm onu güvende tutar.

## question:nodemcu-led-short

NodeMCU tarzı bir kart, 3V3 pininden bir LED'i besliyor. LED karanlık kalıyor. Neyin yanlış?

## hint:nodemcu-led-short

LED'in bacaklarına bak.

## explain:nodemcu-led-short

LED'in kısa bacağı tek başına bir sütunda, bu yüzden hiçbir şeye bağlanmıyor ve döngü kopuk. Onu kartın GND kablosuyla aynı sütuna it.
