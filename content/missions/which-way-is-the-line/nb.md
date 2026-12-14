<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Hvor er linjen?

## summary

Sett en linjesensorrekke under roboten. Den ser hvilken side den svarte linjen er på, og roboten svinger mot den.

## complete

Roboten din fant linjen og fulgte den helt til enden. I starten var det bare sensoren til venstre for midten som så tapen. Programmet stoppet det venstre hjulet, så roboten svingte til venstre inn på linjen.

## step:add-array

Legg til **5-kanals linjesensorrekke**. De fem sensorene sitter på rad under fronten av roboten. Hver utgang blir HIGH over en svart linje. Ledningene til kortet er der allerede.

## step:find-the-line

Åpne **Arena** og trykk **Kjør**. Roboten starter like til høyre for linjen. Den skal svinge til venstre inn på linjen og så følge den til målsonen ved enden.

## tip:find-the-line

Velg **Arena** over benken, og trykk så **Kjør**. Starter du på benken, blir roboten stående løftet opp, så den kan ikke kjøre. Skjer det, trykker du **Nullstill** og kjører igjen i arenaen.

## hint:needs-array

Legg til 5-kanals linjesensorrekke fra dellisten.

## hint:array-unpowered

VCC på sensorrekken må kobles til 5V på kortet. Sett sensorrekken der spøkelseshintet viser.

## hint:left-not-on-board

Utgang D2 på sensorrekken må kobles til pinne 3 på kortet. Sett sensorrekken der spøkelseshintet viser.

## hint:middle-not-on-board

Utgang D3 på sensorrekken må kobles til pinne 10 på kortet. Sett sensorrekken der spøkelseshintet viser.

## hint:right-not-on-board

Utgang D4 på sensorrekken må kobles til pinne 11 på kortet. Sett sensorrekken der spøkelseshintet viser.

## hint:missed-the-end

Roboten nådde ikke enden av linjen. Sjekk at du startet i arenaen.

## hint:lost-the-line

Roboten kjørte av linjen. Sjekk ledningene til sensorrekken: Den venstre sensoren må gå til pinne 3 og den høyre til pinne 11.

## deeper:infrared-reflection

Hver sensor har en infrarød LED og en lyssensor side om side. Hvit tape og et lyst gulv sender det meste av lyset tilbake. Svart tape suger det opp. En komparator på sensorrekken gjør hver måling om til HIGH (mørk) eller LOW (lys). Knappen **Følsomhet** bestemmer hvor den bytter.
