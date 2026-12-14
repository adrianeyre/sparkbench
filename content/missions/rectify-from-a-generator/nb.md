## title

Likerett og jevn ut

## summary

En funksjonsgenerator svinger begge veier. En brolikeretter og en kondensator gjør det til en jevn spenning.

## complete

Broen fikk generatorens sving til å gå én vei, og kondensatoren fylte hullene mellom pukklene. Bare en liten rippel er igjen, så LED-en lyser jevnt.

## step:add-bridge

Forsyningen er en **funksjonsgenerator**. Spenningen svinger + og − 50 ganger i sekundet. Legg til en **brolikeretter**. De to **~**-bena går til den røde og den svarte ledningen. **+**-benet går til motstanden.

## step:add-led

Legg til **LED-en** fra motstanden til brolikeretterens **−**-ben, langt ben ved motstanden. Trykk på **Kjør**. Den lyser, men den flimrer litt, 100 ganger i sekundet.

## step:add-capacitor

Legg til en **elektrolyttkondensator** over brolikeretterens **+**- og **−**-ben. Det lange benet, merket **+**, går til brolikeretterens **+**-ben. Sett **Kapasitans** til 470 µF. Trykk på **Kjør**. Spenningen holder seg nå oppe mellom pukklene.

## hint:needs-generator

Forsyningen skal være en funksjonsgenerator. La den være som den er.

## hint:needs-bridge

Dra en brolikeretter fra skuffen **Deler** til brettet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:ac-not-joined

De to bena merket ~ tar den svingende spenningen: ett til den røde ledningen, ett til den svarte ledningen.

## hint:dc-not-to-resistor

Brolikeretterens +-ben må dele kolonne med motstanden.

## hint:led-not-in-place

LED-en går fra motstanden til brolikeretterens −-ben: langt ben ved motstanden.

## hint:keep-running

La **Kjør** gå et øyeblikk.

## hint:led-dark

LED-en forblir mørk. Vender den riktig vei?

## hint:needs-capacitor

Dra en elektrolyttkondensator fra skuffen **Deler** til brettet.

## hint:capacitor-not-in-place

Kondensatoren går over brolikeretterens + og − ben, med +-benet ved brolikeretterens +-ben.

## hint:not-smooth

Spenningen faller fortsatt lavt mellom pukklene. Sitter kondensatoren på plass?

## deeper:ripple

Uten kondensatoren faller brolikeretterens utgang til null 100 ganger i sekundet. Kondensatoren lagrer ladning på hver topp og gir den tilbake i hullene. En større kondensator gir mindre rippel. En bro mister omtrent 1,4 V, fordi to dioder leder hver gang.
