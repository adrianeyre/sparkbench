## title

Fælles anode-display

## summary

Et display med fælles anode deler sit +ben. Forbind et segment til − gennem en modstand, så lyser det.

## complete

Displayet viser et 7-tal. På et display med fælles anode går det fælles ben til +, og et segment lyser, når strømmen forlader det mod −. Det grønne display virker på samme måde, men lyser grønt.

## step:add-display

Tilføj et **syv-segment-display** henover midten af boardet. Dets fælles ben (**com**) går til den røde ledning, **+**. Et **grønt** display med fælles anode duer også. Intet lyser endnu.

## step:draw-a-one

Tilføj to **modstande** fra segment **b** og segment **c** til −, den sorte ledning. Tryk på **Kør**. De to segmenter til højre lyser og viser et 1-tal.

## step:draw-a-seven

Tilføj endnu en **modstand** fra segment **a**, øverst, til −. Tryk på **Kør**. Nu står der 7.

## hint:needs-display

Træk et syv-segment-display fra skuffen **Dele** over på boardet.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:common-not-to-plus

På et display med fælles anode skal det fælles ben gå til den røde ledning, +. Hold musen over benene for at se deres navne.

## hint:needs-resistors

Du skal bruge to modstande. Træk dem fra skuffen **Dele**.

## hint:b-not-to-minus

Hver modstand skal forbinde et segmentben med den sorte ledning, −.

## hint:b-not-joined

En modstand skal dele kolonne med benet til segment b.

## hint:c-not-joined

En modstand skal dele kolonne med benet til segment c.

## hint:segment-current

Segmenterne får ikke en sikker strøm endnu.

## hint:dark

Der løber ingen strøm. Sidder det fælles ben på +, og når hver modstand −?

## hint:needs-third

Du skal bruge tre modstande i alt. Tilføj en til segment a.

## hint:a-not-joined

En modstand skal dele kolonne med benet til segment a.

## hint:a-current

Det øverste segment får ikke en sikker strøm.

## hint:a-dark

Segment a er mørkt. Tjek, at dets modstand når −.

## deeper:common-anode

Et display med fælles anode har sine syv LED-anoder forbundet til ét ben. Forbind det ben til +, og træk et segments eget ben ned til − gennem en modstand for at tænde det. Det er det modsatte af et display med fælles katode, hvor det fælles ben går til −, og hvert segment får strøm fra +. Mikrocontrollere driver ofte displays med fælles anode ved at trække et ben lavt.
