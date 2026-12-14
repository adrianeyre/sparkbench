## title

Å trekke inn en solenoid fra en brikke

## summary

En ULN2803 har åtte transistorbrytere og diodene som beskytter dem. Én inngang trekker inn en 12 V-solenoid.

## complete

Du holdt inne knappen, og solenoiden trakk inn. ULN2803 er en matrise av åtte Darlington-brytere. Hver av dem kan trekke en stor last til −skinnen. COM-pinnen kobler innebygde dioder til +, så spenningstoppen fra solenoiden når den slås av blir fanget opp. Du trengte ingen ekstra diode.

## step:add-driver

Legg til en **ULN2803-driverbrikke**. Sett den over midtgapet. Pinne 1 går ved 10 kΩ-motstanden. Pinne 9 går ved den svarte ledningen. COM-pinnen, pinne 10, går ved den røde ledningen.

## step:add-solenoid

Legg til en **solenoid**. En **12 V** passer til denne forsyningen. Det ene beinet går ved den røde ledningen. Det andre går til pinne 18 på brikken. Trykk på **Kjør**, velg knappen og bruk **Trykk og hold**: solenoiden trekker inn.

## hint:needs-driver

Dra en **ULN2803-driver** fra skuffen **Deler**.

## hint:short-circuit

Pluss- og minussiden er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:input-not-on-resistor

Pinne 1 må dele kolonne med 10 kΩ-motstanden.

## hint:ground-not-low

Pinne 9 må dele kolonne med den svarte ledningen.

## hint:com-not-high

Pinne 10 (COM) må dele kolonne med den røde ledningen.

## hint:needs-solenoid

Dra en **solenoid** fra skuffen **Deler**.

## hint:solenoid-not-to-plus

Det ene beinet på solenoiden må dele kolonne med den røde ledningen.

## hint:solenoid-not-on-chip

Det andre beinet på solenoiden må dele kolonne med pinne 18 på brikken.

## hint:solenoid-current

Solenoiden får ikke riktig strøm ennå.

## hint:solenoid-off

Solenoiden står stille. Velg knappen og bruk **Trykk og hold**. Sjekk at pinne 9 og pinne 10 på brikken er koblet.

## deeper:arrays-of-switches

ULN2003 har sju av disse bryterne og ULN2803 har åtte. Bruk én til en stor last, eller alle til en rad med laster: reléer, lamper eller spolene i en trinnmotor. Hver utgang kan ta imot omtrent 500 mA.
