## title

Tenn en LED-stolpe

## summary

Et LED-stolpediagram er ti LED-er i ett hus. Tenn noen av dem for å lage en nivåmåler.

## complete

Fire av de ti segmentene lyser som en måler på 40 %. Hvert segment er sin egen LED med sin egen motstand. En mikrokontroller eller en kjede av komparatorer kan tenne flere eller færre når et signal stiger.

## step:add-bar

Sett **LED-stolpediagrammet** på tvers over midten av kortet. Koble alle ti bena på **−**-siden (pinne 11 til 20) til den svarte ledningen. Dette er katodene. Ingenting lyser ennå.

## step:light-two

Sett inn to **motstander** fra den røde ledningen til bena for segment **1** og **2** (pinne 1 og 2). Trykk på **Kjør**. To segmenter lyser.

## step:light-four

Sett inn to **motstander** til for segment **3** og **4**. Trykk på **Kjør**. Fire segmenter lyser, som en måler på 40 %.

## hint:needs-bar

Dra LED-stolpediagrammet fra skuffen **Deler** og over på kortet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:cathode-not-to-minus

Koble katodebena på −-siden (pinne 11 til 20) til den svarte ledningen.

## hint:needs-resistors

Du trenger to motstander. Dra dem fra skuffen **Deler**.

## hint:one-not-joined

En motstand må dele kolonne med benet til segment 1.

## hint:two-not-joined

En motstand må dele kolonne med benet til segment 2.

## hint:segment-current

Segmentene får ikke en trygg strøm ennå.

## hint:dark

Det går ingen strøm. Kobler hver motstand + til et segmentben?

## hint:needs-four

Du trenger fire motstander til sammen.

## hint:three-not-joined

En motstand må dele kolonne med benet til segment 3.

## hint:four-not-joined

En motstand må dele kolonne med benet til segment 4.

## hint:more-current

De nye segmentene får ikke en trygg strøm.

## hint:more-dark

Et nytt segment er mørkt. Kobler hver motstand + til benet sitt?

## deeper:ten-leds

Segment n har anoden på pinne n og katoden på pinne 21 − n, så pinnene går i en ring. Hvert segment er en egen LED, så hvert segment trenger sin egen motstand. 5 V minus omtrent 2 V gir 3 V, og 3 V ÷ 220 Ω er omtrent 14 mA per segment.
