## title

Draai een motor met tandwielkast om

## summary

Een H-brugchip, zoals de SN754410 of L293D, laat een motor beide kanten op draaien. Twee schakelaars kiezen vooruit of achteruit.

## complete

De chip verwisselt de twee aansluitingen van de motor voor je. De ene schakelaar stuurt stroom de ene kant op door de motor, de andere stuurt hem de andere kant op. Een H-brugchip zoals de SN754410 of de L293D is hoe de meeste speelgoedauto’s en robots achteruit rijden.

## step:add-driver

Voeg een **H-brug-driverchip** toe. Een **SN754410** is een goed begin; een **L293D** is vanbinnen hetzelfde. Zet hem over de middelste kloof. Zijn pins 1, 8 en 16 komen bij de rode draad en zijn pin 4 bij de zwarte draad. Pins 2 en 7 gaan naar de twee schakelaars.

## step:add-motor

Voeg een **motor met tandwielkast** toe tussen pin 3 en 6 van de chip. Druk op **Start**, selecteer de linkerschakelaar en vink **Schakelaar aan** aan: de motor draait vooruit.

## step:go-backwards

Zet de linkerschakelaar uit. Selecteer de rechterschakelaar en vink **Schakelaar aan** aan. De stroom door de motor loopt de andere kant op, dus hij draait achteruit.

## tip:go-backwards

Zet de linkerschakelaar uit, selecteer dan de rechterschakelaar en vink **Schakelaar aan** aan.

## hint:needs-driver

Sleep een **SN754410** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:enable-not-high

Pin 1 (de enable-pin) moet in dezelfde kolom zitten als de rode draad.

## hint:power-not-high

Pin 16 moet in dezelfde kolom zitten als de rode draad.

## hint:ground-not-low

Pin 4 moet in dezelfde kolom zitten als de zwarte draad.

## hint:input-not-on-button

Pin 2 moet in dezelfde kolom zitten als de linkerschakelaar.

## hint:needs-motor

Sleep een **motor met tandwielkast** uit de la **Onderdelen**.

## hint:motor-not-on-out1

Het +-pootje van de motor moet in dezelfde kolom zitten als pin 3 van de chip.

## hint:motor-not-on-out2

Het −-pootje van de motor moet in dezelfde kolom zitten als pin 6 van de chip.

## hint:forward-current

De motor krijgt nog niet de juiste stroom.

## hint:motor-still

De motor draait niet. Selecteer de linkerschakelaar en vink **Schakelaar aan** aan.

## hint:backward-volts

De motor draait nog niet achteruit.

## hint:wrong-way

De motor draait nog steeds vooruit. Zet de linker uit en de rechter aan.

## deeper:the-h

De chip heeft vier schakelaars rond de motor, getekend als de letter H. Sluit linksboven en rechtsonder en de stroom gaat één kant op door de motor. Sluit het andere paar en hij gaat de andere kant op.

## deeper:two-chips

De L293D en de SN754410 hebben dezelfde pins. De SN754410 kan iets meer stroom aan en verliest iets minder spanning. Je kunt dus de ene voor de andere inwisselen.
