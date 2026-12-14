## title

En zenerreferanse

## summary

En zenerdiode holder en jevn spenning. Hver zener har sin egen verdi, som 3,3 V, 5,1 V eller 12 V.

## complete

Zeneren holdt en jevn spenning over seg, og motstanden tok resten av de 18 V. Hver zener holder sitt eget tall: en på 3,3 V holder rundt 3,3 V, en på 12 V rundt 12 V. En TVS-diode er en tøff zener som beskytter en krets mot spenningstopper.

## step:add-zener

Forsyningen er en **DC-forsyning** satt til 18 V. En 470 Ω-motstand fører til en tom kolonne. Legg til en **zenerdiode** fra den kolonnen til −, baklengs: stripen går mot motstanden. En **5,1 V zener** er en fin start. En **3,3 V**, **4,7 V**, **6,2 V**, **9,1 V**, **12 V** zener eller en **TVS-diode** går også. Trykk på **Kjør**.

## step:add-led

Legg til **LED-en** etter 1 kΩ-motstanden. Det lange benet går ved motstanden. Trykk på **Kjør**. LED-en lyser av den jevne spenningen zeneren lager.

## hint:needs-zener

Dra en zenerdiode fra skuffen **Deler** over på brettet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:zener-not-to-minus

Den glatte enden på zeneren (anoden) må kobles til −skinnen.

## hint:zener-not-to-resistor

Stripen på zeneren (katoden) må dele kolonne med 470 Ω-motstanden.

## hint:zener-current

Strømmen i zeneren er ikke riktig ennå.

## hint:zener-not-holding

Zeneren leder ikke baklengs. Stripen må vende mot motstanden, og forsyningen må være 18 V.

## hint:zener-voltage

Spenningen over zeneren er ikke riktig ennå.

## hint:zener-high

Spenningen er for høy. Vender zeneren riktig vei?

## hint:needs-led

Dra en LED fra skuffen **Deler** over på brettet.

## hint:led-not-in-place

LED-en går fra 1 kΩ-motstanden til −, med det lange benet ved motstanden.

## hint:led-current

LED-strømmen er ikke riktig ennå.

## hint:led-dark

LED-en er mørk. Vender den riktig vei?

## hint:supply-not-18

Velg forsyningen og sett **Spenning** til 18 V.

## deeper:zener-share

Baklengs oppfører en zener seg som en hvilken som helst diode: den leder ved rundt 0,7 V. Riktig vei blokkerer den til spenningen over den når merkeverdien, så leder den hardt og holder den spenningen. Motstanden tar differansen: for en 5,1 V zener på 18 V har 470 Ω-motstanden 12,9 V over seg, så omtrent 27 mA flyter.
