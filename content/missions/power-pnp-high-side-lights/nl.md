## title

Vermogens-PNP voor lichtjes aan de plus-kant

## summary

Een PNP-vermogenstransistor schakelt belastingen vanaf de +-kant. Gebruik er een om twee leds tegelijk te laten branden.

## complete

Je lichtjes werken. De basis wordt hoog gehouden, dus ze beginnen uit. De knop trekt de basis omlaag, en de PNP-vermogenstransistor laat stroom van + naar beide leds vloeien. Een TIP32C, een TIP42C of een BD140 zou dit werk allemaal doen.

## step:add-pnp

Voeg een **PNP-vermogenstransistor** toe. Een **TIP32C** is een goed begin. Een **TIP42C** of **BD140** kan ook. Zijn emitter (E) gaat naar de rode draad. Zijn basis (B) gaat tussen de twee weerstanden van 4,7 kΩ. Zijn collector (C) gaat waar de twee weerstanden van 470 Ω samenkomen. Druk op **Start**. De leds blijven uit.

## step:add-button

Voeg een **drukknop** toe van de onderste weerstand van 4,7 kΩ naar de zwarte draad. Druk op **Start** en houd hem vast met **Ingedrukt houden**. Beide leds branden.

## hint:needs-pnp

Sleep een PNP-vermogenstransistor uit de la **Onderdelen**. Een TIP32C is een goede keuze.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:emitter-not-to-plus

De emitter (E) van een PNP gaat naar +. Zet hem in de kolom van de rode draad.

## hint:base-not-to-divider

De basis (B) moet een kolom delen met het punt tussen de twee weerstanden van 4,7 kΩ.

## hint:collector-not-to-leds

De collector (C) moet een kolom delen met de weerstanden van 470 Ω van de leds.

## hint:led-on-too-soon

De leds branden voordat de knop is ingedrukt. Controleer de pootjes: emitter naar +, basis naar de weerstanden.

## hint:needs-button

Sleep een drukknop uit de la **Onderdelen**.

## hint:led-current

De ledstroom klopt nog niet.

## hint:led-off

De leds zijn uit. Houd de knop vast met **Ingedrukt houden**.

## deeper:complementary

Een NPN-vermogenstransistor en een PNP-vermogenstransistor vormen een **complementair paar**: de TIP31C en TIP32C, de TIP41C en TIP42C, de BD139 en BD140. De een schakelt aan de −-kant en de ander aan de +-kant. Zet ze samen en een circuit kan stroom naar buiten duwen en weer terugtrekken.
