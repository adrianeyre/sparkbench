## title

Een telefoonscherm uit de jaren negentig

## summary

Het Nokia 5110-scherm is klein, grijs en heel goedkoop. Het werkt op 3,3 V, dus voed het via de 3,3 V-pin van het board en toon een titel.

## complete

Het oude telefoonscherm werkt. Het heeft 84 stippen breed en 48 hoog, en werkt alleen op 3,3 V. De pin voor de achtergrondverlichting is een led, dus die deelt dezelfde 3,3 V.

## step:add-power

Het board heeft een **C**-programma dat een titel schrijft. Selecteer het board om het te lezen.

Voeg het **Nokia 5110**-scherm toe. Sluit **GND** aan op **GND**. Sluit **VCC** en **LIGHT** aan op de **3V3**-pin van het board, niet op **5V**. Dan de vijf signaaldraden. **SCK** gaat naar **D13** en **MOSI** naar **D11**. **CS** gaat naar **D4**, **DC** naar **D5** en **RES** naar **D3**.

## step:run-it

Druk op **Start**. De titel verschijnt, met een streep eronder.

## tip:run-it

Druk op **Start** en kijk naar het scherm.

## hint:needs-screen

Sleep een **Nokia 5110**-scherm uit de la **Onderdelen**.

## hint:screen-not-powered

Het scherm heeft **GND** op **GND** nodig, en **VCC** en **LIGHT** allebei op **3V3**.

## hint:screen-not-wired

Controleer de vijf signaaldraden: **SCK** naar **D13**, **MOSI** naar **D11**, **CS** naar **D4**, **DC** naar **D5** en **RES** naar **D3**.

## hint:screen-blank

Het scherm toont nog geen titel. Het heeft **3V3** nodig, niet **5V**, dus controleer de voedingsdraden. Druk dan op **Start**.

## deeper:voltage

De 5110-chip is gemaakt voor 3,3 V. Op 5 V kan hij beschadigd raken. Dit board geeft ook 5 V op zijn signaalpins, wat echte bouwers oplossen met weerstanden die het signaal omlaag brengen. De simulator is vriendelijker dan de echte wereld.
