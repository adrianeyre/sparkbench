<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Hvor er linjen?

## summary

Sæt en linjesensor under robotten. Den ser, hvilken side den sorte linje er på, og robotten drejer hen mod den.

## complete

Din robot fandt linjen og fulgte den helt til enden. I starten var det kun sensoren til venstre for midten, der så tapen. Programmet stoppede det venstre hjul, så robotten drejede til venstre ind på linjen.

## step:add-array

Tilføj **5-kanals linjesensor**. Dens fem sensorer sidder på en række under robottens forende. Hver udgang bliver HIGH over en sort linje. Dens ledninger til boardet er der allerede.

## step:find-the-line

Åbn **Arena**, og tryk på **Kør**. Robotten starter lige til højre for linjen. Den skal dreje til venstre ind på linjen og så følge den til målzonen for enden.

## tip:find-the-line

Vælg **Arena** over værkbænken, og tryk så på **Kør**. Hvis du starter på værkbænken, står robotten løftet op, så den ikke kan køre. Sker det, så tryk på **Nulstil** og kør igen i arenaen.

## hint:needs-array

Tag 5-kanals linjesensoren fra dele-skuffen.

## hint:array-unpowered

Linjesensorens VCC skal forbindes med boardets 5V. Sæt linjesensoren der, hvor hintet viser.

## hint:left-not-on-board

Linjesensorens udgang D2 skal forbindes med boardets ben 3. Sæt linjesensoren der, hvor hintet viser.

## hint:middle-not-on-board

Linjesensorens udgang D3 skal forbindes med boardets ben 10. Sæt linjesensoren der, hvor hintet viser.

## hint:right-not-on-board

Linjesensorens udgang D4 skal forbindes med boardets ben 11. Sæt linjesensoren der, hvor hintet viser.

## hint:missed-the-end

Robotten nåede ikke enden af linjen. Tjek, at du startede i arenaen.

## hint:lost-the-line

Robotten kørte af linjen. Tjek linjesensorens ledninger: Den venstre sensor skal gå til ben 3 og den højre til ben 11.

## deeper:infrared-reflection

Hver sensor har en infrarød LED og en lyssensor side om side. Hvid tape og et lyst gulv sender det meste af lyset tilbage. Sort tape suger det op. En komparator på linjesensoren laver hver måling om til HIGH (mørk) eller LOW (lys). Knappen **Følsomhed** bestemmer, hvor den skifter.
