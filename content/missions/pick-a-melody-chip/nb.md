## title

Velg en melodibrikke

## summary

En melodibrikke lagrer en melodi og spiller den av seg selv. UM66 spiller Jingle Bells, og UM3481 spiller Gledens ode.

## complete

Brikken din spiller melodien sin. Den lagrer sangen inni seg og sender hver tone til piezoen som et raskt av-og-på-signal. Begge brikkene trenger bare tre bein, så de passer i et musikkort. De går på 3 V: mer enn omtrent 4,5 V ville ødelagt dem.

## step:add-chip

Batteriet gir 3 V, som et knappcelle-batteri i et kort. Legg til en **melodibrikke**. **Melodi-IC (UM3481)** spiller Gledens ode. **Melodi-IC (UM66)** går også. VDD-beinet går til + og VSS-beinet går til −.

## step:add-piezo

Legg til en **piezoskive** fra OUT-beinet på brikken til −skinnen. Trykk på **Kjør** og slå på lyd.

## hint:needs-chip

Dra en **melodi-IC** fra skuffen **Deler**.

## hint:short-circuit

Pluss- og minussiden er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:chip-power

VDD-beinet på brikken må gå til +skinnen.

## hint:chip-ground

VSS-beinet på brikken må gå til −skinnen.

## hint:needs-piezo

Dra en **piezoskive** fra skuffen **Deler**.

## hint:piezo-not-on-out

+beinet på piezoen må dele kolonne med OUT-beinet på brikken.

## hint:keep-running

La kretsen kjøre litt lenger.

## hint:no-sound

Piezoen får ikke noe signal. Sjekk beina på brikken og +beinet på piezoen.

## hint:stuck-on

Spenningen på piezoen synker aldri. Sjekk at −beinet går til −skinnen.

## deeper:same-chip-new-tune

De to brikkene er samme design med en ulik melodi brent inn. UM3481 spiller litt raskere, med omtrent 180 slag i minuttet. Hver tar omtrent 0,1 mA, så et knappcelle-batteri kan drive dem i dagevis.
