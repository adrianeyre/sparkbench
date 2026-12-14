## title

Halve steg med en DRV8825

## summary

En DRV8825 kan ta mindre steg når du setter M0-pinnen høy. Koble den til 5 V og tell rundene.

## complete

M0 høy setter DRV8825 i halvstegsmodus: 400 steg gir én runde. Motoren går jevnere, og programmet telte rundene i Seriemonitor. DRV8825 lager sin egen logikkforsyning fra motorens 12 V, så den trenger ingen VDD-ledning.

## step:add-driver

Legg til en **DRV8825-driver**. STEP- og DIR-pinnene går til pinne 3 og 4 på kortet. VMOT-pinnen går ved den røde ledningen og GND-pinnen ved den svarte ledningen. De fire spolepinnene går til NEMA 17.

## step:join-m0

Legg til en Ledning fra **M0**-pinnen på driveren til **5V**-pinnen på kortet. Trykk på **Kjør**: Seriemonitor teller rundene, og motoren tar halve steg.

## hint:needs-driver

Dra en **DRV8825-driver** fra skuffen **Deler**.

## hint:short-circuit

Pluss- og minussiden er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:step-not-on-pin

STEP på driveren må dele kolonne med pinne 3 på kortet.

## hint:dir-not-on-pin

DIR på driveren må dele kolonne med pinne 4 på kortet.

## hint:vmot-not-to-plus

VMOT på driveren må dele kolonne med den røde ledningen.

## hint:gnd-not-to-minus

GND på driveren må dele kolonne med den svarte ledningen.

## hint:m0-not-high

M0 på driveren må kobles med en Ledning til 5V-pinnen på kortet.

## hint:motor-current

Motoren får ikke riktig strøm ennå.

## hint:motor-still

Ingen strøm når motoren. Sjekk at de fire spolepinnene treffer NEMA 17.

## hint:no-turns

Rundetallet har ikke nådd 1 ennå. La den gå litt lenger.

## deeper:m-pins

De tre pinnene M0, M1 og M2 velger stegstørrelsen. Alle lave er hele steg. M0 høy er halve steg. Flere pinner høye gir kvart, åttedels, sekstendels og trettitodels steg. Hver halvering gir dobbelt så mange steg for én runde.
