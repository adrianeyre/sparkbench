## title

Vælg en Schmitt-inverter

## summary

En vilkårlig Schmitt-inverter, en modstand og en kondensator giver en jævn blinker.

## complete

Schmitt-inverteren laver et ur. Kondensatoren oplades gennem modstanden, til porten vipper, og aflades så gennem den, til porten vipper tilbage. 74HCT14, 74LS14 og CD40106 gør alle det.

## step:add-chip

En gul **LED** er klar på portens udgang. Tilføj en **Schmitt-inverter**-chip over midterrillen ved LED'en. Alle duer: en 74HCT14, en 74LS14 eller en CD40106.

## step:add-timing

Tilføj en 47 kΩ **modstand** fra portens udgang tilbage til dens indgang. Tilføj så en 10 µF **kondensator** fra indgangen til minussiden, med dens +-ben på indgangen. Tryk på **Kør**, og se LED'en blinke.

## hint:needs-gate

Træk Schmitt-inverter-chippen fra skuffen **Dele** til midterrillen.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den ledning, der forbinder dem.

## hint:needs-resistor

Træk en modstand fra skuffen **Dele**.

## hint:needs-capacitor

Træk en kondensator fra skuffen **Dele**.

## hint:cap-not-on-input

Kondensatorens +-ben skal forbindes til portens indgang (ben 1).

## hint:cap-minus

Kondensatorens −-ben skal forbindes til minussiden.

## hint:keep-running

Lad den køre et par sekunder, så du kan se den blinke.

## hint:never-on

LED'en er ikke tændt endnu. Tjek, hvilken vej den vender, og at chippen har strøm.

## hint:never-off

LED'en bliver ved med at lyse. Er kondensatoren sat til 10 µF og modstanden til 47 kΩ, og forbinder modstanden udgangen med indgangen?

## deeper:hysteresis

Hver Schmitt-port har to skifteniveauer med et mellemrum imellem. Det mellemrum forhindrer, at udgangen flakker. Det er det, der lader én port, én modstand og én kondensator lave et rent slag. Større værdier giver en langsommere blinken.
