## title

Kør en stepmotor med gear

## summary

En lille 28BYJ-48-stepmotor skal bruge mere strøm, end et boardben kan give. Et ULN2003-driverboard kører den for dig.

## complete

Din stepmotor drejer en hel omgang og derefter en halv omgang tilbage. Boardet sender fire ben i et mønster. ULN2003-driveren forstærker hvert af dem, så motorens spoler får strøm nok. De fire LED'er på driveren lyser efter tur, mens motoren tager sine skridt. Gear inde i motoren omsætter 2048 skridt til én omgang af akslen.

## step:add-driver

Sæt et **ULN2003-driverboard** i. Dets ben IN1 til IN4 går til boardets ben 8, 9, 10 og 11. Dets VCC-ben går ved den røde ledning og dets GND-ben ved den sorte ledning.

## step:add-motor

Sæt en **28BYJ-48-stepmotor** i. Dens fire spoleledninger går til driverens fire udgangsben, blå, lyserød, gul og orange. Dens røde ledning går til +-skinnen. Tryk på **Kør**: motoren drejer en omgang og derefter en halv omgang tilbage.

## hint:needs-driver

Træk et **ULN2003-driverboard** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:in1-not-on-pin

Driverens IN1 skal dele kolonne med boardets ben 8.

## hint:in4-not-on-pin

Driverens IN4 skal dele kolonne med boardets ben 11.

## hint:vcc-not-to-plus

Driverens VCC skal dele kolonne med den røde ledning.

## hint:gnd-not-to-minus

Driverens GND skal dele kolonne med den sorte ledning.

## hint:needs-motor

Træk en **28BYJ-48-stepmotor** fra skuffen **Dele**.

## hint:red-not-to-plus

Motorens røde ledning skal forbindes til +-skinnen.

## hint:blue-not-on-driver

Motorens blå ledning skal dele kolonne med driverens OUT4.

## hint:orange-not-on-driver

Motorens orange ledning skal dele kolonne med driverens OUT1.

## hint:program-silent

Tryk på **Kør** og vent et øjeblik, til boardet starter sit program.

## deeper:why-a-driver

Hver spole i denne motor tager ca. 100 mA. Et boardben giver ca. 20 mA, så det kan ikke klare opgaven alene. ULN2003 rummer syv Darlington-transistorkontakter. Hver af dem lader en lille benstrøm tænde en stor spolestrøm. De små LED'er på boardet viser, hvilke spoler der er tændt.

## deeper:gearing

Stepmotoren skal bruge 32 skridt for at dreje en gang rundt. Et gear inde i motoren sætter det ned 64 gange. Så akslen skal bruge 2048 skridt for en omgang. Den drejer langsomt, men med god kraft.
