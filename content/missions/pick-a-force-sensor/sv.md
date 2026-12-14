## title

Välj en kraftsensor

## summary

En kraftsensors motstånd sjunker när du trycker på den. Bygg en spänningsdelare som visar hur hårt det trycks.

## complete

Din tryckmätare fungerar. Orörd är sensorn några hundra kiloohm och mittspänningen är nära 0 V. Nedtryckt med 20 N faller den till ungefär 500 Ω, så den tar nästan ingen spänning och mitten hoppar till nästan 5 V. En liten platta och en stor platta fungerar så här.

## step:add-pad

Lägg till en **kraftsensor** ovanför 10 kΩ-motståndet. Antingen **Kraftsensor (FSR)** eller **Stor kraftsensor** går bra. Det ena benet går vid den röda kabeln och det andra vid motståndet. Tryck på **Kör**. Ingen trycker på den, så mitten stannar under 0,5 V.

## step:press-it

Välj kraftsensorn och höj **Kraft** till 20 N, som om du stod på den. Mittspänningen hoppar över 4 V.

## tip:press-it

Välj kraftsensorn och skjut sedan **Kraft** uppåt medan kretsen körs.

## hint:needs-pad

Dra en **kraftsensor** från lådan **Delar**.

## hint:short-circuit

Plus- och minussidan är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:pad-not-to-plus

Ett ben på kraftsensorn måste dela kolumn med den röda kabeln.

## hint:pad-not-at-mid

Det andra benet måste dela kolumn med 10 kΩ-motståndet.

## hint:rest-voltage

Mittspänningen är för hög när ingen står på plattan. Kontrollera båda benen på kraftsensorn.

## hint:pressed-voltage

Mittspänningen är inte hög nog än.

## hint:not-pressed

Mittspänningen är fortfarande låg. Välj kraftsensorn och höj **Kraft** till 20 N.

## deeper:not-a-scale

En kraftsensor visar hur hårt, men inte hur mycket, i gram. Dess motstånd ändras i en kurva, inte en rak linje, och det driver med tiden. Den är bra för ”är det någon där?” och ”hårdare eller mjukare?”. För att väga använder du en lastcell.
