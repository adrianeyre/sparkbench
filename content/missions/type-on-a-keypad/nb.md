## title

Skriv på et tastatur

## summary

Et 4×4-tastatur er seksten taster i et rutenett. Et kort skanner radene og kolonnene for å finne hvilken tast du trykket på.

## complete

Kortet så tasten din og skrev ut tegnet. Et 4×4-tastatur har 8 ledninger, ikke 16. Hver tast kobler én radledning til én kolonneledning. Kortet trekker kolonnene lavt én om gangen og ser etter raden som går lavt sammen med den.

## step:start-board

Et **mikrokontroller**-kort, et **4×4-tastatur** og en grønn LED er koblet opp. Trykk på **Kjør** og åpne **Seriemonitor**. Kortet sier “Press a key.”

## step:press-key

Velg **tastaturet** og trykk på tasten **5**. Kortet skriver ut “Key: 5”.

## tip:start-board

Trykk på **Kjør** og åpne **Seriemonitor**.

## tip:press-key

Velg tastaturet og trykk på tasten 5.

## hint:needs-keypad

Tastaturet mangler. Dra et **4×4-tastatur** fra skuffen **Deler** over på benken og koble det til kortet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:program-silent

Trykk på **Kjør** og vent et øyeblikk mens kortet starter programmet sitt.

## hint:key-not-seen

Kortet har ikke sett tasten. Trykk på **Kjør**, velg så tastaturet og trykk på tasten **5**. Sjekk de åtte ledningene.

## deeper:scanning

Seksten taster på seksten pinner ville spist opp et lite kort. Et rutenett trenger bare rader pluss kolonner: 4 + 4 = 8 pinner. Keypad-biblioteket setter én kolonne lav om gangen. Hvis en rad også leses lav, er tasten der de krysser, trykket ned. Et 3×4-tastatur, som på en telefon, bruker det samme trikset med 7 ledninger.
