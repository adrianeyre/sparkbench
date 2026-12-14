## title

Fire taster, fire lamper

## summary

Et 1×4-tastatur har en fælles ledning og en ledning til hver tast. Hver tast tænder lampen ved siden af.

## complete

Hver tast tændte sin egen LED. Den fælles ledning går til stel, og hver tastledning går til et ben med pull-up. Når du trykker på en tast, forbindes dens ben til stel, så benet læser lavt.

## step:start-board

Et **mikrocontroller**-board, et **1×4-tastatur** og fire LED'er er tilsluttet. Tryk på **Kør**. LED'erne forbliver mørke.

## step:press-key

Vælg **tastaturet** og tryk på tast **3**. Boardet udskriver “Key 3”, og den tredje LED tændes.

## tip:start-board

Tryk på **Kør**.

## tip:press-key

Vælg tastaturet og tryk på tast 3.

## hint:needs-keys

Tastaturet mangler. Træk et **1×4 membrantastatur** fra skuffen **Dele** over på værkbænken og forbind det til boardet.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:led-lit-early

En LED lyser, før der er trykket på nogen tast. Tjek tastaturets ledninger.

## hint:key-not-seen

Boardet har ikke set tasten. Tryk på **Kør**, vælg derefter tastaturet og tryk på tast **3**. Tjek de fem ledninger.

## deeper:pull-up

Boardets ben er sat til INPUT_PULLUP, som trækker hvert ben op til 5 V med en stor modstand inde i chippen. En nedtrykt tast forbinder benet til stel, og stel vinder. Så benet læser **lavt**, mens tasten er trykket ned.
