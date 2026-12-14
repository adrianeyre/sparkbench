## title

Tænd en LED-søjle

## summary

En LED-søjle er ti LED'er i ét hus. Tænd nogle af dem for at lave en niveaumåler.

## complete

Fire af de ti segmenter lyser som en måler på 40 %. Hvert segment er sin egen LED med sin egen modstand. En mikrocontroller eller en kæde af komparatorer kan tænde flere eller færre, når et signal stiger.

## step:add-bar

Sæt **LED-søjlen** på tværs af midten af boardet. Forbind alle ti ben på **−**-siden (ben 11 til 20) til den sorte ledning. Det er katoderne. Der lyser ikke noget endnu.

## step:light-two

Sæt to **modstande** fra den røde ledning til benene for segment **1** og **2** (ben 1 og 2). Tryk på **Kør**. To segmenter lyser.

## step:light-four

Sæt to **modstande** mere på til segment **3** og **4**. Tryk på **Kør**. Fire segmenter lyser, som en måler på 40 %.

## hint:needs-bar

Træk LED-søjlen fra skuffen **Dele** ind på boardet.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:cathode-not-to-minus

Forbind katodebenene på −-siden (ben 11 til 20) til den sorte ledning.

## hint:needs-resistors

Du skal bruge to modstande. Træk dem fra skuffen **Dele**.

## hint:one-not-joined

En modstand skal dele kolonne med benet til segment 1.

## hint:two-not-joined

En modstand skal dele kolonne med benet til segment 2.

## hint:segment-current

Segmenterne får ikke en sikker strøm endnu.

## hint:dark

Der løber ingen strøm. Forbinder hver modstand + med et segmentben?

## hint:needs-four

Du skal bruge fire modstande i alt.

## hint:three-not-joined

En modstand skal dele kolonne med benet til segment 3.

## hint:four-not-joined

En modstand skal dele kolonne med benet til segment 4.

## hint:more-current

De nye segmenter får ikke en sikker strøm.

## hint:more-dark

Et nyt segment er mørkt. Forbinder hver modstand + med sit ben?

## deeper:ten-leds

Segment n har sin anode på ben n og sin katode på ben 21 − n, så benene løber i en ring. Hvert segment er en separat LED, så hvert segment skal have sin egen modstand. 5 V minus ca. 2 V giver 3 V, og 3 V ÷ 220 Ω er ca. 14 mA pr. segment.
