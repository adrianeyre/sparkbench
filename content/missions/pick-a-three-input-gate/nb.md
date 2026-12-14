## title

Velg en port med tre innganger

## summary

En AND med tre innganger tenner bare en LED når alle tre knappene holdes inne.

## complete

AND med 3 innganger trenger alle tre knappene. Hold bare to inne, og LED-en forblir mørk. 74HC10 (NAND) og 74HC27 (NOR) har også tre innganger, men de svarer annerledes.

## step:add-chip

Tre **trykknapper** og 10 kΩ-motstandene deres er klare. Legg til en port-brikke med tre innganger over det midterste gapet. Dette oppdraget bruker AND-en, 74HC11. 74HC10 og 74HC27 hører til samme gruppe.

## step:add-led

Legg til en 330 Ω **motstand** og en grønn **LED** fra brikkens utgang til −-siden. Trykk på **Kjør** og hold inne alle tre knappene. LED-en tennes.

## hint:needs-gate

Dra brikken med 3-inngangsporten fra skuffen **Deler** til det midterste gapet.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:led-off-when-it-should-be-on

LED-en er av. Hold inne alle tre knappene, og sjekk at brikken er AND-en (74HC11).

## deeper:wider

En port med flere innganger stiller bare flere spørsmål. NAND med 3 innganger er lav bare når alle tre er høye. NOR med 3 innganger er høy bare når alle tre er lave.
