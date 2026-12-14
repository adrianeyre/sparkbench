## title

Velg en Schmitt-NOG

## summary

En Schmitt-NOG-blinker som bare går mens bryteren er på.

## complete

Bryteren er portens enable. Med den på virker NOG-porten som en inverter, og blinkeren går. Med den av forblir utgangen høy, og LED-en forblir mørk. Både 74HC132 og CD4093 fungerer slik.

## step:add-chip

En **vippebryter** og motstanden på 10 kΩ er klare. Sett inn en **Schmitt NOG-port**-brikke over midtgapet, ved bryteren. Begge duger: en 74HC132 eller en CD4093.

## step:add-timing

Sett inn en **motstand** på 47 kΩ fra utgangen på porten til den andre inngangen. Sett inn en **kondensator** på 10 µF fra den inngangen til −-siden, med +-benet på inngangen. Sett inn en blå **LED** og en **motstand** på 330 Ω fra +-siden til utgangen. Velg bryteren og kryss av for **Bryter på**. Trykk på **Kjør**.

## hint:needs-gate

Dra Schmitt-NOG-brikken fra skuffen **Deler** til midtgapet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:needs-resistor

Dra motstandene fra skuffen **Deler**.

## hint:needs-capacitor

Dra en kondensator fra skuffen **Deler**.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:keep-running

La den gå et par sekunder så du kan se at den blinker.

## hint:never-on

LED-en har ikke slått seg på. Er det krysset av for **Bryter på**, og vender LED-en riktig vei?

## hint:never-off

LED-en forblir på. Sjekk at motstanden og kondensatoren er satt til 47 kΩ og 10 µF.

## deeper:enable

En NOG-port med den ene inngangen holdt høy virker som en NOT-port. Med den inngangen lav sitter utgangen fast på høy. Så den andre inngangen er en **enable**: den lar klokken gå, eller stopper den.
