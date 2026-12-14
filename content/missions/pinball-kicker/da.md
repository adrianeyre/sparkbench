## title

Flipperspil-sparker

## summary

En knap og en transistor affyrer en 5 V solenoide, som sparkeren i et flipperspil. En diode holder transistoren i sikkerhed.

## complete

Solenoiden er en spole med et metalstempel. Strøm gennem spolen trækker stemplet ind med et klik. Når du slipper, sparker spolen en spænding op. Dioden giver spidsen en vej uden om spolen, så transistoren ikke tager skade.

## step:add-solenoid

Tilføj en **solenoide**. En **5 V**-en passer til dette batteri. Det ene ben går ved den røde ledning. Det andet går ved transistorens kollektor (C). Tryk på **Kør**, vælg knappen og brug **Tryk og hold**: solenoiden trækker ind.

## step:add-flyback

Tilføj en **diode** hen over solenoiden, med dens streg mod den røde ledning. Den fanger spidsen, når solenoiden slipper.

## hint:needs-solenoid

Træk en **solenoide** fra skuffen **Dele**.

## hint:solenoid-not-to-plus

Det ene ben på solenoiden skal dele kolonne med den røde ledning.

## hint:solenoid-not-on-collector

Det andet ben på solenoiden skal dele kolonne med transistorens kollektor (C).

## hint:solenoid-current

Solenoiden får ikke den rigtige strøm endnu.

## hint:solenoid-off

Solenoiden står stille. Vælg knappen, og brug **Tryk og hold**.

## hint:diode-not-on-coil

Diodens almindelige ende skal forbindes til solenoidens ben ved transistoren.

## hint:diode-not-to-plus

Diodens stribede ende skal nå den røde ledning.

## deeper:plunger-force

En solenoides træk vokser med strømmen og antallet af vindinger i ledningen. En 5 V solenoide som denne tager omkring 200 mA. En 12 V-en har flere vindinger af tyndere ledning, så den trækker hårdere fra en højere forsyning.
