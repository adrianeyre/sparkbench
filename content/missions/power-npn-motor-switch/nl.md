## title

Motorschakelaar met vermogenstransistor

## summary

Een NPN-vermogenstransistor kan de stroom dragen die een motor nodig heeft. Gebruik er een om een motor te laten draaien.

## complete

Je motor draait. Een kleine stroom door de basisweerstand laat een veel grotere stroom door de motor lopen. Een TIP31C, een TIP41C, een MJE3055 of een BD139 zou dit werk allemaal doen. De diode vangt de piek op die de motor maakt als hij stopt.

## step:add-transistor

Voeg een **NPN-vermogenstransistor** toe. Een **TIP31C** is een goed begin. Een **TIP41C**, **MJE3055** of **BD139** kan ook. Zijn emitter (E) gaat naar de zwarte draad. Zijn basis (B) gaat bij de weerstand van 470 Ω. Zijn collector (C) gaat bij het onderste pootje van de motor.

## step:add-button

Voeg een **drukknop** toe van de rode draad naar de weerstand van 470 Ω. Druk op **Start** en houd hem vast met **Ingedrukt houden**. De motor draait.

## hint:needs-transistor

Sleep een NPN-vermogenstransistor uit de la **Onderdelen**. Een TIP31C is een goede keuze.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:emitter-not-to-minus

De emitter (E) moet een kolom delen met de zwarte draad, zodat hij met − verbonden is.

## hint:base-not-to-resistor

De basis (B, het middelste pootje) moet een kolom delen met de weerstand van 470 Ω.

## hint:collector-not-to-motor

De collector (C) moet een kolom delen met het onderste pootje van de motor.

## hint:needs-button

Sleep een drukknop uit de la **Onderdelen**.

## hint:motor-current

De motorstroom klopt nog niet.

## hint:motor-off

De motor draait niet. Houd de knop vast met **Ingedrukt houden**. Controleer of de knop de rode draad met de weerstand van 470 Ω verbindt.

## deeper:tab

Vermogenstransistors hebben een metalen lip. Die voert warmte af. Een motor kan een ampère of meer trekken, en een kleine TO-92-transistor zou doorbranden. Een TIP31C kan 3 A aan, een TIP41C 6 A en een MJE3055 10 A.
