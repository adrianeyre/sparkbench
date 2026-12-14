## title

Halve stappen met een DRV8825

## summary

Een DRV8825 kan kleinere stappen zetten als je zijn M0-pin hoog maakt. Verbind hem met 5 V en tel de omwentelingen.

## complete

M0 hoog zet de DRV8825 in halve-stapmodus: 400 stappen maken één omwenteling. De motor loopt soepeler, en het programma telde de omwentelingen in de Seriële monitor. De DRV8825 maakt zijn eigen logicavoeding uit de 12 V van de motor, dus hij heeft geen VDD-draad nodig.

## step:add-driver

Voeg een **DRV8825-driver** toe. Zijn STEP- en DIR-pins gaan naar pin 3 en 4 van het bordje. Zijn VMOT-pin gaat naast de rode draad en zijn GND-pin naast de zwarte draad. Zijn vier spoelpins gaan naar de NEMA 17.

## step:join-m0

Voeg een Draad toe van de **M0**-pin van de driver naar de **5V**-pin van het bordje. Druk op **Start**: de Seriële monitor telt de omwentelingen, en de motor zet halve stappen.

## hint:needs-driver

Sleep een **DRV8825-driver** uit de lade **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:step-not-on-pin

STEP van de driver moet in dezelfde kolom zitten als pin 3 van het bordje.

## hint:dir-not-on-pin

DIR van de driver moet in dezelfde kolom zitten als pin 4 van het bordje.

## hint:vmot-not-to-plus

VMOT van de driver moet in dezelfde kolom zitten als de rode draad.

## hint:gnd-not-to-minus

GND van de driver moet in dezelfde kolom zitten als de zwarte draad.

## hint:m0-not-high

M0 van de driver moet met een Draad zijn verbonden met de 5V-pin van het bordje.

## hint:motor-current

De motor krijgt nog niet de juiste stroom.

## hint:motor-still

Er komt geen stroom bij de motor. Controleer of de vier spoelpins de NEMA 17 bereiken.

## hint:no-turns

Het aantal omwentelingen heeft 1 nog niet bereikt. Laat het wat langer lopen.

## deeper:m-pins

De drie pins M0, M1 en M2 kiezen de stapgrootte. Allemaal laag zijn hele stappen. M0 hoog zijn halve stappen. Meer pins hoog geven kwart-, achtste-, zestiende- en tweeëndertigste stappen. Elke halvering geeft twee keer zoveel stappen voor één omwenteling.
