## title

Steg en girmotor

## summary

En liten 28BYJ-48-trinnmotor trenger mer strøm enn en pinne på kortet gir. Et ULN2003-driverkort steger den for deg.

## complete

Trinnmotoren din snurrer én hel runde, så en halv runde tilbake. Kortet sender fire pinner i et mønster. ULN2003-driveren forsterker hver av dem, så spolene i motoren får nok strøm. De fire LED-ene på driveren lyser etter tur mens motoren stegrer. Gir inni motoren gjør 2048 steg om til én runde på akselen.

## step:add-driver

Sett inn et **ULN2003-driverkort**. Pinnene IN1 til IN4 går til pinne 8, 9, 10 og 11 på kortet. VCC-pinnen går ved den røde ledningen og GND-pinnen ved den svarte ledningen.

## step:add-motor

Sett inn en **28BYJ-48-trinnmotor**. De fire spoleledningene går til de fire utgangspinnene på driveren: blå, rosa, gul og oransje. Den røde ledningen går til +-skinnen. Trykk på **Kjør**: motoren snurrer én runde, så en halv runde tilbake.

## hint:needs-driver

Dra et **ULN2003-driverkort** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:in1-not-on-pin

IN1 på driveren må dele kolonne med pinne 8 på kortet.

## hint:in4-not-on-pin

IN4 på driveren må dele kolonne med pinne 11 på kortet.

## hint:vcc-not-to-plus

VCC på driveren må dele kolonne med den røde ledningen.

## hint:gnd-not-to-minus

GND på driveren må dele kolonne med den svarte ledningen.

## hint:needs-motor

Dra en **28BYJ-48-trinnmotor** fra skuffen **Deler**.

## hint:red-not-to-plus

Den røde ledningen på motoren må kobles til +-skinnen.

## hint:blue-not-on-driver

Den blå ledningen på motoren må dele kolonne med OUT4 på driveren.

## hint:orange-not-on-driver

Den oransje ledningen på motoren må dele kolonne med OUT1 på driveren.

## hint:program-silent

Trykk på **Kjør** og vent et øyeblikk til kortet starter programmet sitt.

## deeper:why-a-driver

Hver spole i denne motoren tar omtrent 100 mA. En pinne på kortet gir omtrent 20 mA, så den klarer ikke jobben alene. ULN2003 inneholder sju Darlington-transistorbrytere. Hver av dem lar en liten pinnestrøm slå på en stor spolestrøm. De små LED-ene på kortet viser hvilke spoler som er på.

## deeper:gearing

Trinnmotoren trenger 32 steg for å snurre én gang. Et gir inni bremser det ned 64 ganger. Så akselen trenger 2048 steg for én runde. Den snurrer sakte, men med god kraft.
