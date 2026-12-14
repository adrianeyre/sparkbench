## title

Flipperspill-sparker

## summary

En knapp og en transistor utløser en 5 V solenoid, som sparkeren i et flipperspill. En diode holder transistoren trygg.

## complete

Solenoiden er en spole med et metallstempel. Strøm gjennom spolen trekker stempelet inn med et klikk. Når du slipper, sparker spolen opp en spenningstopp. Dioden gir toppen en vei rundt spolen, så transistoren tar ikke skade.

## step:add-solenoid

Legg til en **solenoid**. En **5 V** passer til dette batteriet. Det ene benet går ved den røde ledningen. Det andre går ved kollektoren (C) på transistoren. Trykk på **Kjør**, velg knappen og bruk **Trykk og hold**: solenoiden trekker inn.

## step:add-flyback

Legg til en **diode** over solenoiden, med stripen mot den røde ledningen. Den fanger toppen når solenoiden slipper.

## hint:needs-solenoid

Dra en **solenoid** fra skuffen **Deler**.

## hint:solenoid-not-to-plus

Det ene benet på solenoiden må dele kolonne med den røde ledningen.

## hint:solenoid-not-on-collector

Det andre benet på solenoiden må dele kolonne med kollektoren (C) på transistoren.

## hint:solenoid-current

Solenoiden får ikke riktig strøm ennå.

## hint:solenoid-off

Solenoiden står stille. Velg knappen og bruk **Trykk og hold**.

## hint:diode-not-on-coil

Den vanlige enden på dioden må kobles til benet på solenoiden ved transistoren.

## hint:diode-not-to-plus

Den stripete enden på dioden må nå den røde ledningen.

## deeper:plunger-force

Trekket til en solenoid vokser med strømmen og antall viklinger av ledning. En 5 V solenoid som denne tar omtrent 200 mA. En 12 V har flere viklinger av tynnere ledning, så den trekker hardere fra en høyere forsyning.
