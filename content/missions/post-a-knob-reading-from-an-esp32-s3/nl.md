## title

Post de stand van een knop vanaf een ESP32-S3

## summary

Een ESP32-S3-achtig bord kan op wifi komen. Sluit een knop aan op pin IO4 en het bord post de stand naar een nepserver.

## complete

Je bord kwam op het nep-wifi en postte de stand van de knop. De knop is een spanningsdeler: zijn middelste pootje geeft een spanning tussen 0 V en 3,3 V, en de ADC van het bord maakt er een getal van. De RGB-led op het bord toont groen als een POST lukt. Er verlaat niets je browser.

## step:add-knob

Het **ESP32-S3-achtige bord** staat op de Werkbank met zijn programma geladen. Voeg een **potentiometer** (een knop) toe. Eén buitenste pootje gaat naar de pin **3V3** van het bord en het andere naar zijn pin **GND**. Zijn middelste pootje gaat naar pin **IO4**. Druk op **Hint** om te zien waar.

## step:run

Druk op **Start** en open de **Netwerkmonitor**. Wacht een paar seconden. Elke POST draagt de stand van de knop.

## tip:run

Druk op **Start**, open dan de **Netwerkmonitor** en wacht een paar seconden.

## hint:needs-knob

Sleep een **potentiometer** uit de la **Onderdelen**.

## hint:knob-not-on-io4

Het middelste pootje van de knop moet een kolom delen met de pin **IO4** van het bord.

## hint:knob-not-on-3v3

Eén buitenste pootje van de knop moet een kolom delen met de pin **3V3** van het bord.

## hint:knob-not-on-gnd

Het andere buitenste pootje moet een kolom delen met de pin **GND** van het bord.

## hint:no-post

Druk op **Start** en wacht een paar seconden. Het bord moet eerst op wifi komen.

## deeper:adc-reading

De ESP32-S3 heeft een 12-bits ADC, dus hij leest 0 tot 4095. Met de knop in het midden staat IO4 op ongeveer 1,65 V, dus de waarde is ongeveer de helft van 4095. Draai aan de knop en de volgende POST toont een nieuw getal.
