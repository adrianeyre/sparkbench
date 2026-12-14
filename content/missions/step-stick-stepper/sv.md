## title

Stega en NEMA 17

## summary

En step-stick-drivare gör två enkla signaler, STEP och DIR, till de spolströmmar som en NEMA 17-stegmotor behöver.

## complete

Din NEMA 17 snurrar två varv åt ena hållet, sedan två varv tillbaka, och ökar och minskar farten. Varje puls på STEP är ett steg. DIR säger vilket håll. A4988- och DRV8825-drivare kallas step-sticks, och de gör samma jobb. Kortet behöver aldrig själv slå på och av den stora spolströmmen.

## step:add-driver

Lägg till en **step-stick-drivare**. En **A4988** är en bra början; en **DRV8825** skulle också fungera. Dess STEP- och DIR-ben går till kortets ben 3 och 4. Dess VMOT-ben går vid den röda kabeln och dess GND-ben vid den svarta kabeln. På en A4988 kopplar du ihop RST och SLP och sätter VDD vid kortets 5 V.

## step:add-motor

Lägg till en **Stegmotor NEMA 17**. Dess fyra kablar går till drivarens spolben: 1A och 1B för den första spolen, 2A och 2B för den andra. Tryck på **Kör**: motorn snurrar två varv och sedan två varv tillbaka.

## hint:needs-driver

Dra en **step-stick-drivare**, till exempel en A4988, från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:step-not-on-pin

Drivarens STEP måste dela kolumn med kortets ben 3.

## hint:dir-not-on-pin

Drivarens DIR måste dela kolumn med kortets ben 4.

## hint:vmot-not-to-plus

Drivarens VMOT måste dela kolumn med den röda kabeln.

## hint:gnd-not-to-minus

Drivarens GND måste dela kolumn med den svarta kabeln.

## hint:needs-motor

Dra en **Stegmotor NEMA 17** från lådan **Delar**.

## hint:motor-current

Motorn får inte rätt ström än.

## hint:motor-still

Ingen ström når motorns spolar. Kontrollera att kablarna möter 1A, 1B, 2A och 2B, och att drivaren har ström.

## hint:program-silent

Programmet har inte avslutat sina rörelser. Om motorn står stilla kanske drivaren inte har ström på VDD, eller så är RST och SLP inte hopkopplade.

## deeper:microsteps

En NEMA 17 tar 200 hela steg för ett varv. Drivaren kan också dela varje steg i halva, fjärdedelar och mindre. MS-benen väljer detta. Mindre steg gör motorn mjukare och tystare.

## deeper:current-limit

En step-stick håller spolströmmen vid den **strömgräns** du ställer in, så att spolarna inte brinner. Motorns egen matning på 12 V är långt mer än dess spolar behöver. Drivaren hackar den till pulser som ger precis rätt ström.
