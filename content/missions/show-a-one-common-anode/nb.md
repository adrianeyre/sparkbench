## title

Display med felles anode

## summary

Et display med felles anode deler +beinet sitt. Koble et segment til − gjennom en motstand, så lyser det.

## complete

Displayet viser et 7-tall. På et display med felles anode går det felles beinet til +, og et segment lyser når strømmen forlater det mot −. Det grønne displayet virker på samme måte, men lyser grønt.

## step:add-display

Legg til et **sjusegmentdisplay** over midten av kortet. Det felles beinet (**com**) går til den røde ledningen, **+**. Et **grønt** display med felles anode duger også. Ingenting lyser ennå.

## step:draw-a-one

Legg til to **motstander** fra segment **b** og segment **c** til −, den svarte ledningen. Trykk på **Kjør**. De to segmentene til høyre lyser og viser et 1-tall.

## step:draw-a-seven

Legg til en **motstand** til fra segment **a**, øverst, til −. Trykk på **Kjør**. Nå står det 7.

## hint:needs-display

Dra et sjusegmentdisplay fra skuffen **Deler** over på kortet.

## hint:short-circuit

Pluss- og minussiden er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:common-not-to-plus

På et display med felles anode må det felles beinet gå til den røde ledningen, +. Hold musen over beina for å se navnene deres.

## hint:needs-resistors

Du trenger to motstander. Dra dem fra skuffen **Deler**.

## hint:b-not-to-minus

Hver motstand må koble et segmentben til den svarte ledningen, −.

## hint:b-not-joined

En motstand må dele kolonne med beinet til segment b.

## hint:c-not-joined

En motstand må dele kolonne med beinet til segment c.

## hint:segment-current

Segmentene får ikke en trygg strøm ennå.

## hint:dark

Ingen strøm går. Sitter det felles beinet på +, og når hver motstand −?

## hint:needs-third

Du trenger tre motstander til sammen. Legg til en for segment a.

## hint:a-not-joined

En motstand må dele kolonne med beinet til segment a.

## hint:a-current

Det øverste segmentet får ikke en trygg strøm.

## hint:a-dark

Segment a er mørkt. Sjekk at motstanden når −.

## deeper:common-anode

Et display med felles anode har de sju LED-anodene koblet til ett ben. Koble det beinet til + og trekk beinet til et segment ned til − gjennom en motstand for å tenne det. Dette er det motsatte av et display med felles katode, der det felles beinet går til − og hvert segment mates fra +. Mikrokontrollere driver ofte displayer med felles anode ved å trekke en pinne lav.
