## title

Tänd ett ljusstapeldiagram

## summary

En LED-stapeldisplay är tio lysdioder i ett och samma hölje. Tänd några för att göra en nivåmätare.

## complete

Fyra av de tio segmenten lyser som en mätare på 40 %. Varje segment är en egen lysdiod med eget motstånd. En mikrokontroller eller en kedja av komparatorer kan tända fler eller färre när en signal stiger.

## step:add-bar

Sätt dit **LED-stapeldisplayen** tvärs över mitten av kortet. Koppla alla tio benen på **−**-sidan (stift 11 till 20) till den svarta kabeln. Det här är katoderna. Inget lyser än.

## step:light-two

Lägg till två **motstånd** från den röda kabeln till benen för segment **1** och **2** (stift 1 och 2). Tryck på **Kör**. Två segment lyser.

## step:light-four

Lägg till två **motstånd** till för segment **3** och **4**. Tryck på **Kör**. Fyra segment lyser, som en mätare på 40 %.

## hint:needs-bar

Dra LED-stapeldisplayen från lådan **Delar** till kortet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:cathode-not-to-minus

Koppla katodbenen på −-sidan (stift 11 till 20) till den svarta kabeln.

## hint:needs-resistors

Du behöver två motstånd. Dra dem från lådan **Delar**.

## hint:one-not-joined

Ett motstånd måste dela kolumn med benet för segment 1.

## hint:two-not-joined

Ett motstånd måste dela kolumn med benet för segment 2.

## hint:segment-current

Segmenten får ingen säker ström än.

## hint:dark

Ingen ström flyter. Förbinder varje motstånd + med ett segmentben?

## hint:needs-four

Du behöver fyra motstånd totalt.

## hint:three-not-joined

Ett motstånd måste dela kolumn med benet för segment 3.

## hint:four-not-joined

Ett motstånd måste dela kolumn med benet för segment 4.

## hint:more-current

De nya segmenten får ingen säker ström.

## hint:more-dark

Ett nytt segment är mörkt. Förbinder varje motstånd + med sitt ben?

## deeper:ten-leds

Segment n har anoden på stift n och katoden på stift 21 − n, så stiften går i en ring. Varje segment är en separat lysdiod, så varje segment behöver sitt eget motstånd. 5 V minus ungefär 2 V ger 3 V, och 3 V ÷ 220 Ω är ungefär 14 mA per segment.
