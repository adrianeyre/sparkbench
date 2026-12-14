## title

Fire taster, fire lamper

## summary

Et 1×4-tastatur har én felles ledning og en ledning til hver tast. Hver tast tenner lampen ved siden av.

## complete

Hver tast tente sin egen LED. Den felles ledningen går til jord, og hver tastledning går til en pinne med pull-up. Når du trykker på en tast, kobles pinnen til jord, så pinnen leser lavt.

## step:start-board

Et **mikrokontroller**-kort, et **1×4-tastatur** og fire LED-er er koblet opp. Trykk på **Kjør**. LED-ene forblir mørke.

## step:press-key

Velg **tastaturet** og trykk på tast **3**. Kortet skriver ut «Key 3», og den tredje LED-en lyser.

## tip:start-board

Trykk på **Kjør**.

## tip:press-key

Velg tastaturet og trykk på tast 3.

## hint:needs-keys

Tastaturet mangler. Dra et **1×4 membrantastatur** fra skuffen **Deler** over på benken og koble det til kortet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:led-lit-early

En LED lyser før noen tast er trykket. Sjekk ledningene til tastaturet.

## hint:key-not-seen

Kortet har ikke sett tasten. Trykk på **Kjør**, velg deretter tastaturet og trykk på tast **3**. Sjekk de fem ledningene.

## deeper:pull-up

Kortets pinner er satt til INPUT_PULLUP, som trekker hver av dem opp til 5 V med en stor motstand inne i brikken. En nedtrykt tast kobler pinnen til jord, og jord vinner. Så pinnen leser **lavt** mens tasten er trykket ned.
