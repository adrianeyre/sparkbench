## title

Skriv på et tastatur

## summary

Et 4×4-tastatur er seksten taster i et gitter. Et board scanner rækkerne og kolonnerne for at finde den tast, du trykkede på.

## complete

Boardet så din tast og skrev dens tegn ud. Et 4×4-tastatur har 8 ledninger, ikke 16. Hver tast forbinder én rækkeledning med én kolonneledning. Boardet trækker kolonnerne lavt én ad gangen og leder efter den række, der går lavt sammen med den.

## step:start-board

Et **mikrocontroller**-board, et **4×4-tastatur** og en grøn LED er forbundet. Tryk på **Kør**, og åbn **Serial-monitor**. Boardet siger “Press a key.”

## step:press-key

Vælg **tastaturet**, og tryk på tasten **5**. Boardet skriver “Key: 5”.

## tip:start-board

Tryk på **Kør**, og åbn **Serial-monitor**.

## tip:press-key

Vælg tastaturet, og tryk på tasten 5.

## hint:needs-keypad

Tastaturet mangler. Træk et **4×4-tastatur** fra skuffen **Dele** over på værkbænken, og forbind det til boardet.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:program-silent

Tryk på **Kør**, og vent et øjeblik, mens boardet starter sit program.

## hint:key-not-seen

Boardet har ikke set tasten. Tryk på **Kør**, vælg derefter tastaturet og tryk på tasten **5**. Tjek de otte ledninger.

## deeper:scanning

Seksten taster på seksten ben ville æde et lille board. Et gitter behøver kun rækker plus kolonner: 4 + 4 = 8 ben. Keypad-biblioteket sætter én kolonne lavt ad gangen. Hvis en række også læser lavt, er tasten, hvor de krydser, trykket ned. Et 3×4-tastatur, som på en telefon, bruger det samme trick med 7 ledninger.
