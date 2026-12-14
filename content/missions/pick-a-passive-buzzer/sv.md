## title

Välj en passiv summer

## summary

En passiv summer har ingen egen melodi. En 555-timer ger den en signal, och den spelar med den tonhöjden.

## complete

Din summer spelar en ton. 555:an slår på och av sin utgång hundratals gånger i sekunden. En passiv summer följer den signalen, så tonen är den som timern bestämmer. En magnetisk summer och en mini-piezosummer fungerar likadant, med ett annat ljud och en annan ström.

## step:add-capacitor

555-timern och dess två motstånd är redo. Lägg till en **keramisk kondensator** från timerns stift 2 och 6 till −skenan. Dess 100 nF är precis rätt.

## step:add-buzzer

Lägg till en **passiv summer** från timerns utgång (stift 3) till −skenan. En **magnetisk summer** eller en **mini-piezosummer** går också bra. Tryck på **Kör**.

## hint:needs-capacitor

Dra en **keramisk kondensator** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:capacitor-not-on-timer

Ett ben på kondensatorn måste dela kolumn med Kabeln från stift 2 och 6. Det andra benet går till −skenan.

## hint:needs-buzzer

Dra en **passiv summer** från lådan **Delar**.

## hint:buzzer-not-on-output

Summerns +ben måste dela kolumn med timerns stift 3.

## hint:buzzer-not-to-minus

Summerns −ben måste gå till −skenan.

## hint:keep-running

Låt kretsen gå lite längre.

## hint:no-sound

Summern får aldrig en hög spänning. Kontrollera kondensatorn och att summern sitter på stift 3.

## hint:stuck-on

Summerns spänning sjunker aldrig. Timern växlar inte. Kontrollera kondensatorn.

## deeper:passive-or-active

En passiv summer är bara en spole eller en kristall som rör sig när spänningen ändras. Tonhöjden kommer från signalen, så en summer kan spela många toner. En aktiv summer har sin egen oscillator och spelar alltid en enda ton. En passiv är billigare att göra, och den behöver en signalkälla som en 555 eller ett korts tone().
