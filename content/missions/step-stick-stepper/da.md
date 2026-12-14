## title

Kør en NEMA 17 trin for trin

## summary

En step-stick-driver laver to enkle signaler, STEP og DIR, om til de spolestrømme, en NEMA 17-stepmotor har brug for.

## complete

Din NEMA 17 drejer to omgange den ene vej og to omgange tilbage, mens den speeder op og bremser ned. Hver puls på STEP er ét trin. DIR siger, hvilken vej. A4988- og DRV8825-drivere kaldes step-sticks, og de gør det samme job. Boardet behøver aldrig selv at skifte den store spolestrøm.

## step:add-driver

Tilføj en **step-stick-driver**. En **A4988** er en god start; en **DRV8825** ville også virke. Dens STEP- og DIR-ben går til boardets ben 3 og 4. Dens VMOT-ben går ved den røde ledning og dens GND-ben ved den sorte ledning. På en A4988 skal du forbinde RST og SLP og sætte VDD ved boardets 5 V.

## step:add-motor

Tilføj en **NEMA 17-stepmotor**. Dens fire ledninger går til driverens spoleben: 1A og 1B til den første spole, 2A og 2B til den anden. Tryk på **Kør**: motoren drejer to omgange og så to omgange tilbage.

## hint:needs-driver

Træk en **step-stick-driver**, for eksempel en A4988, fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:step-not-on-pin

Driverens STEP skal dele kolonne med boardets ben 3.

## hint:dir-not-on-pin

Driverens DIR skal dele kolonne med boardets ben 4.

## hint:vmot-not-to-plus

Driverens VMOT skal dele kolonne med den røde ledning.

## hint:gnd-not-to-minus

Driverens GND skal dele kolonne med den sorte ledning.

## hint:needs-motor

Træk en **NEMA 17-stepmotor** fra skuffen **Dele**.

## hint:motor-current

Motoren får ikke den rigtige strøm endnu.

## hint:motor-still

Der kommer ingen strøm til motorens spoler. Tjek, at dens ledninger mødes ved 1A, 1B, 2A og 2B, og at driveren har strøm.

## hint:program-silent

Programmet har ikke gennemført sine bevægelser. Hvis motoren står stille, har driveren måske ingen strøm på VDD, eller RST og SLP er måske ikke forbundet.

## deeper:microsteps

En NEMA 17 tager 200 hele trin for én omgang. Driveren kan også dele hvert trin i halve, fjerdedele og mindre. MS-benene vælger det. Mindre trin gør motoren mere jævn og stille.

## deeper:current-limit

En step-stick holder spolestrømmen ved den **strømgrænse**, du sætter, så spolerne ikke brænder. Motorens egen forsyning på 12 V er langt mere, end dens spoler har brug for. Driveren hakker den i pulser, der giver præcis den rigtige strøm.
