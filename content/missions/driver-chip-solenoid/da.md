## title

Skyd en solenoide af sted fra en chip

## summary

En ULN2803 rummer otte transistorkontakter og dioderne, der beskytter dem. Ét input trækker en 12 V-solenoide ind.

## complete

Du holdt knappen nede, og solenoiden trak ind. ULN2803 er et array af otte Darlington-kontakter. Hver af dem kan trække en stor belastning til −skinnen. Dens COM-ben forbinder indbyggede dioder til +, så solenoidens spændingspigge, når den slukker, bliver fanget. Du behøvede ingen ekstra diode.

## step:add-driver

Tilføj en **ULN2803-driverchip**. Sæt den henover midtergabet. Dens ben 1 går ved 10 kΩ-modstanden. Dens ben 9 går ved den sorte ledning. Dens COM-ben, ben 10, går ved den røde ledning.

## step:add-solenoid

Tilføj en **solenoide**. En **12 V** passer til denne forsyning. Det ene ben går ved den røde ledning. Det andet går til chippens ben 18. Tryk på **Kør**, vælg knappen og brug **Tryk og hold**: solenoiden trækker ind.

## hint:needs-driver

Træk en **ULN2803-driver** fra skuffen **Dele**.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:input-not-on-resistor

Ben 1 skal dele kolonne med 10 kΩ-modstanden.

## hint:ground-not-low

Ben 9 skal dele kolonne med den sorte ledning.

## hint:com-not-high

Ben 10 (COM) skal dele kolonne med den røde ledning.

## hint:needs-solenoid

Træk en **solenoide** fra skuffen **Dele**.

## hint:solenoid-not-to-plus

Det ene ben på solenoiden skal dele kolonne med den røde ledning.

## hint:solenoid-not-on-chip

Det andet ben på solenoiden skal dele kolonne med chippens ben 18.

## hint:solenoid-current

Solenoiden får ikke den rigtige strøm endnu.

## hint:solenoid-off

Solenoiden står stille. Vælg knappen og brug **Tryk og hold**. Tjek, at chippens ben 9 og ben 10 er forbundet.

## deeper:arrays-of-switches

ULN2003 rummer syv af disse kontakter, og ULN2803 rummer otte. Brug én til en stor belastning, eller alle til en række belastninger: relæer, lamper eller spolerne i en stepmotor. Hver udgang kan trække omkring 500 mA.
