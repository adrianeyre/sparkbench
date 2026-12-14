## title

Kjør en NEMA 17 trinn for trinn

## summary

En step-stick-driver gjør to enkle signaler, STEP og DIR, om til spolestrømmene en NEMA 17-trinnmotor trenger.

## complete

NEMA 17-en din snurrer to omdreininger én vei og to tilbake, mens den øker og senker farten. Hver puls på STEP er ett trinn. DIR sier hvilken vei. A4988- og DRV8825-drivere kalles step-sticks, og de gjør den samme jobben. Kortet trenger aldri å slå den store spolestrømmen av og på selv.

## step:add-driver

Legg til en **step-stick-driver**. En **A4988** er en god start; en **DRV8825** ville også gått. STEP- og DIR-pinnene går til pinne 3 og 4 på kortet. VMOT-pinnen går ved den røde ledningen og GND-pinnen ved den svarte ledningen. På en A4988 kobler du sammen RST og SLP, og setter VDD ved 5 V på kortet.

## step:add-motor

Legg til en **NEMA 17-trinnmotor**. De fire ledningene går til spolepinnene på driveren: 1A og 1B for den første spolen, 2A og 2B for den andre. Trykk på **Kjør**: motoren snurrer to omdreininger, så to tilbake.

## hint:needs-driver

Dra en **step-stick-driver**, for eksempel en A4988, fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:step-not-on-pin

STEP på driveren må dele kolonne med pinne 3 på kortet.

## hint:dir-not-on-pin

DIR på driveren må dele kolonne med pinne 4 på kortet.

## hint:vmot-not-to-plus

VMOT på driveren må dele kolonne med den røde ledningen.

## hint:gnd-not-to-minus

Driverens GND må dele kolonne med den svarte ledningen.

## hint:needs-motor

Dra en **NEMA 17-trinnmotor** fra skuffen **Deler**.

## hint:motor-current

Motoren får ikke riktig strøm ennå.

## hint:motor-still

Ingen strøm når spolene i motoren. Sjekk at ledningene møter 1A, 1B, 2A og 2B, og at driveren har strøm.

## hint:program-silent

Programmet har ikke fullført bevegelsene sine. Hvis motoren står stille, har kanskje ikke driveren strøm på VDD, eller RST og SLP er kanskje ikke koblet sammen.

## deeper:microsteps

En NEMA 17 tar 200 hele trinn for én omdreining. Driveren kan også dele hvert trinn i halve, fjerdedeler og mindre. MS-pinnene velger dette. Mindre trinn gjør motoren jevnere og stillere.

## deeper:current-limit

En step-stick holder spolestrømmen ved den **strømgrensen** du setter, slik at spolene ikke brenner. Motorens egen forsyning på 12 V er langt mer enn spolene trenger. Driveren hakker den i pulser som gir akkurat riktig strøm.
