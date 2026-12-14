## title

Velg en Schmitt-inverter

## summary

Hvilken som helst Schmitt-inverter, en motstand og en kondensator gir en jevn blinker.

## complete

Schmitt-inverteren lager en klokke. Kondensatoren lades opp gjennom motstanden til porten vipper, og tømmes så gjennom den til porten vipper tilbake. 74HCT14, 74LS14 og CD40106 gjør alle dette.

## step:add-chip

En gul **LED** er klar på utgangen til porten. Legg til en **Schmitt-inverter**-brikke over midtgapet, ved LED-en. Hvilken som helst går: en 74HCT14, en 74LS14 eller en CD40106.

## step:add-timing

Legg til en 47 kΩ **motstand** fra utgangen på porten tilbake til inngangen. Legg så til en 10 µF **kondensator** fra inngangen til minussiden, med +-benet på inngangen. Trykk **Kjør** og se LED-en blinke.

## hint:needs-gate

Dra Schmitt-inverter-brikken fra skuffen **Deler** til midtgapet.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:needs-resistor

Dra en motstand fra skuffen **Deler**.

## hint:needs-capacitor

Dra en kondensator fra skuffen **Deler**.

## hint:cap-not-on-input

+-benet på kondensatoren må kobles til inngangen på porten (pinne 1).

## hint:cap-minus

−-benet på kondensatoren må kobles til minussiden.

## hint:keep-running

La den gå i et par sekunder så du kan se den blinke.

## hint:never-on

LED-en har ikke tent ennå. Sjekk hvilken vei den vender, og at brikken har strøm.

## hint:never-off

LED-en blir værende på. Er kondensatoren satt til 10 µF og motstanden til 47 kΩ, og kobler motstanden utgangen til inngangen?

## deeper:hysteresis

Hver Schmitt-port har to koblingsnivåer, med et gap mellom dem. Det gapet hindrer at utgangen flakker. Det er det som lar én port, én motstand og én kondensator lage et rent slag. Større verdier gir en tregere blinking.
