## title

Tell omdreiningene til en motor

## summary

En TB6612FNG kjører en liten N20-girmotor. Enkoderen sender pulser, så kortet kan telle omdreininger og fortelle farten.

## complete

N20-en snurrer og kortet teller enkoderpulsene. Tre pulser er én omdreining av motoren, og 300 er én omdreining av akselen, på grunn av girkassen på 100 til 1. Kortet gjør tellingen om til o/min. Å telle omdreininger er slik en robot vet hvor langt den har kjørt.

## step:add-driver

Legg til en **TB6612FNG-driver**. Pinnene AIN1, AIN2, PWMA og STBY går til kortets pinne 7, 8, 5 og 9. VM-pinnen går ved den røde ledningen, VCC til kortets 5V, og GND-pinnene ved den svarte ledningen.

## step:add-motor

Legg til en **N20-girmotor med enkoder**. De to motorpinnene går til driverens AO1 og AO2. Enkoderpinnen C1 går til kortets pinne 2. GND går ved den svarte ledningen og enkoderstrømmen ved kortets 5V. Trykk på **Kjør**: motoren snurrer og Seriemonitor viser o/min.

## hint:needs-driver

Dra en **TB6612FNG-driver** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:ain1-not-on-pin

Driverens AIN1 må dele kolonne med kortets pinne 7.

## hint:pwma-not-on-pin

Driverens PWMA må dele kolonne med kortets pinne 5.

## hint:stby-not-on-pin

Driverens STBY må dele kolonne med kortets pinne 9.

## hint:vm-not-to-plus

Driverens VM må dele kolonne med den røde ledningen.

## hint:gnd-not-to-minus

Driverens GND må dele kolonne med den svarte ledningen.

## hint:needs-motor

Dra en **N20-girmotor med enkoder** fra skuffen **Deler**.

## hint:motor-not-on-ao1

Motorens M1 må dele kolonne med driverens AO1.

## hint:encoder-not-on-pin

Enkoderens C1 må dele kolonne med kortets pinne 2.

## hint:motor-current

Motoren får ikke riktig strøm ennå.

## hint:motor-still

Motoren snurrer ikke. Sjekk at STBY er koblet: driveren sover til STBY går høy.

## deeper:standby-pin

TB6612FNG har en standby-pinne. Holdt lav slår den av begge motorene for å spare strøm. Programmet hever STBY for å vekke driveren, så en manglende STBY-ledning stopper motoren.

## deeper:why-an-encoder

En motor uten enkoder går, men ingen vet hvor langt den har snurret. Enkoderen lager en puls for hver del av en omdreining. Tell pulsene, så vet du omdreiningene. To enkoderkanaler forteller deg også hvilken vei den snurret.
