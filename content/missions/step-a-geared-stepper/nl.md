## title

Laat een stappenmotor met tandwielkast stappen

## summary

Een kleine 28BYJ-48-stappenmotor heeft meer stroom nodig dan een pin van het board geeft. Een ULN2003-driverbord laat hem voor je stappen.

## complete

Je stappenmotor draait één hele slag en daarna een halve slag terug. Het board stuurt vier pins in een patroon. De ULN2003-driver versterkt elk ervan, zodat de spoelen van de motor genoeg stroom krijgen. De vier leds op de driver lichten om de beurt op terwijl de motor stapt. Tandwielen in de motor maken van 2048 stappen één slag van de as.

## step:add-driver

Voeg een **ULN2003-driverbord** toe. Zijn pins IN1 tot IN4 gaan naar de pins 8, 9, 10 en 11 van het board. Zijn VCC-pin komt bij de rode draad en zijn GND-pin bij de zwarte draad.

## step:add-motor

Voeg een **28BYJ-48-stappenmotor** toe. Zijn vier spoeldraden gaan naar de vier uitgangspins van de driver: blauw, roze, geel en oranje. Zijn rode draad gaat naar de +-rail. Druk op **Start**: de motor draait één slag en daarna een halve slag terug.

## hint:needs-driver

Sleep een **ULN2003-driverbord** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:in1-not-on-pin

IN1 van de driver moet in dezelfde kolom zitten als pin 8 van het board.

## hint:in4-not-on-pin

IN4 van de driver moet in dezelfde kolom zitten als pin 11 van het board.

## hint:vcc-not-to-plus

VCC van de driver moet in dezelfde kolom zitten als de rode draad.

## hint:gnd-not-to-minus

GND van de driver moet in dezelfde kolom zitten als de zwarte draad.

## hint:needs-motor

Sleep een **28BYJ-48-stappenmotor** uit de la **Onderdelen**.

## hint:red-not-to-plus

De rode draad van de motor moet met de +-rail verbonden zijn.

## hint:blue-not-on-driver

De blauwe draad van de motor moet in dezelfde kolom zitten als OUT4 van de driver.

## hint:orange-not-on-driver

De oranje draad van de motor moet in dezelfde kolom zitten als OUT1 van de driver.

## hint:program-silent

Druk op **Start** en wacht even tot het board zijn programma start.

## deeper:why-a-driver

Elke spoel van deze motor neemt ongeveer 100 mA. Een pin van het board geeft ongeveer 20 mA, dus die kan het werk niet alleen. De ULN2003 bevat zeven Darlington-transistorschakelaars. Elk laat een piepkleine pinstroom een grote spoelstroom schakelen. De kleine leds op het bord laten zien welke spoelen aan staan.

## deeper:gearing

De stappenmotor heeft 32 stappen nodig voor één slag. Een tandwielkast erin vertraagt dat 64 keer. De as heeft dus 2048 stappen nodig voor één slag. Hij draait langzaam, maar met veel kracht.
