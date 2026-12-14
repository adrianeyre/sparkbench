## title

Een solenoïde aansturen met een chip

## summary

Een ULN2803 bevat acht transistorschakelaars en de diodes om ze te beschermen. Eén ingang trekt een solenoïde van 12 V aan.

## complete

Je hield de knop ingedrukt en de solenoïde trok aan. De ULN2803 is een array van acht darlingtonschakelaars. Elk kan een grote belasting naar de −rail trekken. Zijn COM-pin verbindt ingebouwde diodes met +, dus de spanningspiek van de solenoïde als hij uitgaat wordt opgevangen. Je had geen extra diode nodig.

## step:add-driver

Voeg een **ULN2803-driverchip** toe. Zet hem over de middenstrook. Pin 1 gaat naast de weerstand van 10 kΩ. Pin 9 gaat naast de zwarte draad. De COM-pin, pin 10, gaat naast de rode draad.

## step:add-solenoid

Voeg een **solenoïde** toe. Eentje van **12 V** past bij deze voeding. Eén pootje gaat naast de rode draad. Het andere gaat naar pin 18 van de chip. Druk op **Start**, selecteer de knop en gebruik **Ingedrukt houden**: de solenoïde trekt aan.

## hint:needs-driver

Sleep een **ULN2803-driver** uit de lade **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:input-not-on-resistor

Pin 1 moet in dezelfde kolom zitten als de weerstand van 10 kΩ.

## hint:ground-not-low

Pin 9 moet in dezelfde kolom zitten als de zwarte draad.

## hint:com-not-high

Pin 10 (COM) moet in dezelfde kolom zitten als de rode draad.

## hint:needs-solenoid

Sleep een **solenoïde** uit de lade **Onderdelen**.

## hint:solenoid-not-to-plus

Een pootje van de solenoïde moet in dezelfde kolom zitten als de rode draad.

## hint:solenoid-not-on-chip

Het andere pootje van de solenoïde moet in dezelfde kolom zitten als pin 18 van de chip.

## hint:solenoid-current

De solenoïde krijgt nog niet de juiste stroom.

## hint:solenoid-off

De solenoïde staat stil. Selecteer de knop en gebruik **Ingedrukt houden**. Controleer of pin 9 en pin 10 van de chip zijn aangesloten.

## deeper:arrays-of-switches

De ULN2003 bevat zeven van deze schakelaars en de ULN2803 acht. Gebruik er een voor een grote belasting, of allemaal voor een rij belastingen: relais, lampen of de spoelen van een stappenmotor. Elke uitgang kan ongeveer 500 mA opnemen.
