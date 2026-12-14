## title

Display med gemensam anod

## summary

En display med gemensam anod delar sitt +ben. Koppla ett segment till − genom ett motstånd så lyser det.

## complete

Displayen visar en 7:a. På en display med gemensam anod går det delade benet till +, och ett segment lyser när strömmen lämnar det mot −. Den gröna displayen fungerar på samma sätt, men lyser grönt.

## step:add-display

Lägg till en **sjusegmentsdisplay** över mitten av kortet. Dess delade ben (**com**) går till den röda kabeln, **+**. En **grön** display med gemensam anod går också bra. Inget lyser än.

## step:draw-a-one

Lägg till två **motstånd** från segment **b** och segment **c** till −, den svarta kabeln. Tryck på **Kör**. De två högra segmenten lyser och visar en 1:a.

## step:draw-a-seven

Lägg till ytterligare ett **motstånd** från segment **a**, högst upp, till −. Tryck på **Kör**. Nu står det 7.

## hint:needs-display

Dra en sjusegmentsdisplay från lådan **Delar** till kortet.

## hint:short-circuit

Plus- och minussidan är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:common-not-to-plus

På en display med gemensam anod måste det delade benet gå till den röda kabeln, +. Håll muspekaren över benen för att se deras namn.

## hint:needs-resistors

Du behöver två motstånd. Dra dem från lådan **Delar**.

## hint:b-not-to-minus

Varje motstånd måste förbinda ett segmentben med den svarta kabeln, −.

## hint:b-not-joined

Ett motstånd måste dela kolumn med benet för segment b.

## hint:c-not-joined

Ett motstånd måste dela kolumn med benet för segment c.

## hint:segment-current

Segmenten får inte en säker ström än.

## hint:dark

Ingen ström går. Sitter det delade benet på +, och når varje motstånd −?

## hint:needs-third

Du behöver tre motstånd totalt. Lägg till ett för segment a.

## hint:a-not-joined

Ett motstånd måste dela kolumn med benet för segment a.

## hint:a-current

Det översta segmentet får inte en säker ström.

## hint:a-dark

Segment a är mörkt. Kontrollera att dess motstånd når −.

## deeper:common-anode

En display med gemensam anod har sina sju lysdiodsanoder förenade till ett ben. Koppla det benet till + och dra ett segments eget ben ner till − genom ett motstånd för att tända det. Det är motsatsen till en display med gemensam katod, där det delade benet går till − och varje segment matas från +. Mikrokontrollers driver ofta displayer med gemensam anod genom att dra ett stift lågt.
