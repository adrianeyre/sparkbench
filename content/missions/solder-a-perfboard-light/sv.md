## title

Löd en lampa på ett hålkort

## summary

Ett hålkort har inga dolda förbindelser. Löd ett motstånd och en lysdiod på det, förbind deras kontaktytor och tänd lysdioden.

## complete

Din lysdiod lyser. På ett hålkort är ingenting förbundet förrän du förbinder det. Lödfogar fäster varje ben vid sin kontaktyta. Lödbryggor förbinder en kontaktyta med nästa. Strömmen gick från batteriet, genom motståndet och lysdioden, och tillbaka.

## step:solder-resistor

Ett **hålkort** är ett kort med kopparkontaktytor. Till skillnad från ett kopplingsdäck är inga kontaktytor förbundna inuti. Batteriets röda sladd slutar på kontaktyta **b1**. Motståndet står på kontaktytorna **a1** och **a5**.

Markera motståndet och tryck på **Löd** för att fästa båda benen. Välj sedan verktyget **Lödbrygga** och klicka på kontaktyta **b1** och sedan kontaktyta **a1**. Det förbinder den röda sladden med motståndet. Tryck på **Lödbrygga** igen för att sluta.

## tip:solder-resistor

Markera motståndet, tryck på **Löd** och använd sedan verktyget **Lödbrygga** för att förbinda kontaktyta b1 med kontaktyta a1.

## step:join-led

Lysdioden står på kontaktytorna **a6** och **a7**. Dess långa ben (anoden) är på **a6**. Markera lysdioden och tryck på **Löd**. Använd sedan verktyget **Lödbrygga** för att förbinda kontaktyta **a5** med kontaktyta **a6**. Motståndet matar nu lysdioden.

## tip:join-led

Markera lysdioden, tryck på **Löd** och använd sedan verktyget **Lödbrygga** för att förbinda kontaktyta a5 med kontaktyta a6.

## step:close-loop

En sladd är kvar: batteriets svarta sladd slutar på kontaktyta **b7**. Använd verktyget **Lödbrygga** för att förbinda kontaktyta **a7** med kontaktyta **b7**. Det sluter slingan.

## tip:close-loop

Använd verktyget **Lödbrygga** för att förbinda kontaktyta a7 med kontaktyta b7.

## step:run-it

Tryck på **Kör**. Lysdioden ska lysa. En lysdiod trivs med en ström mellan 5 och 20 mA.

## tip:run-it

Tryck på **Kör**. Om den inte lyser, kontrollera att varje ben är fastlött.

## hint:resistor-not-joined

Den röda sladden måste nå motståndet. Löd båda motståndets ben och brygga sedan kontaktyta b1 till kontaktyta a1.

## hint:led-not-joined

Motståndet och lysdioden måste vara förbundna. Löd lysdiodens ben och brygga sedan kontaktyta a5 till kontaktyta a6.

## hint:loop-not-closed

Slingan är inte sluten än. Brygga kontaktyta a7 till kontaktyta b7 och kontrollera att lysdiodens korta ben är fastlött.

## hint:led-current

Strömmen genom lysdioden är inte inom det säkra området än.

## hint:led-dark

Nästan ingen ström flyter. Tryck på **Kör** och kontrollera att varje ben är fastlött.

## hint:too-bright

För mycket ström flyter. Markera motståndet och välj ett större värde, till exempel 470 Ω.

## deeper:why-solder

På ett kopplingsdäck håller fjädrande klämmor varje ben och förbinder hålen i en rad. Det går snabbt, men det är inte bestående. På ett hålkort är smält lödtenn både lim och sladd. En fog håller fast ett ben vid sin kontaktyta för alltid, och en brygga för ström från en kontaktyta till nästa.

Lödtenn är en blandning av metaller som smälter vid låg värme. Det flyter ut över kopparn och stelnar. En bra fog är blank. En matt, klumpig en leder kanske inte ström, och det kallas en kall lödning.
