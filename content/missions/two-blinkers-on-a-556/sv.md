## title

Två blinkers på en 556

## summary

En 556 rymmer två 555-timers. Två kretsar kan göra det här jobbet, och varje halva blinkar med sin egen LED.

## complete

Båda halvorna blinkar. De delar ström, men var och en har sina egna motstånd och sin egen kondensator, så var och en håller sin egen tid. En 556 eller en ICM7556 kan göra det här jobbet.

## step:add-chip

Två uppsättningar motstånd är klara, en för varje timer. Lägg till en **dubbel timer**. En **556** är en bra början. En **ICM7556** går också bra. Ben 14 går till den röda kabeln och ben 7 till den svarta kabeln. Ben 4 och 10 går också till den röda kabeln. Timer ett använder ben 1, 2, 5 och 6. Timer två använder ben 8, 9, 12 och 13.

## step:add-capacitors

Lägg till två **kondensatorer**, en i änden av varje långt motstånd, till den svarta kabeln. Varje +-ben sitter vid sitt motstånd. Markera var och en och sätt dess **Kapacitans** till 22 µF. Lägg också till de två **LED**, från varje 470 Ω-motstånd till den svarta kabeln. Tryck på **Kör** och se båda blinka.

## hint:needs-chip

Dra en dubbel timer från lådan **Delar**. En 556 är ett bra val.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:no-power

Ben 14 måste dela kolumn med den röda kabeln.

## hint:no-ground

Ben 7 måste dela kolumn med den svarta kabeln.

## hint:first-timer-wrong

Ben 1, den första timerns urladdningsben, måste dela kolumn med 1 kΩ-motståndet.

## hint:needs-two-capacitors

Lägg till två kondensatorer, en för varje timer.

## hint:needs-two-leds

Lägg till två LED, en för varje timer.

## hint:first-cap-plus

En kondensators +-ben måste anslutas till änden av 22 kΩ-motståndet, vid den första timerns tröskelben (ben 2).

## hint:second-cap-plus

En kondensators +-ben måste anslutas till änden av 47 kΩ-motståndet, vid den andra timerns tröskelben (ben 12).

## hint:keep-running

Låt den gå några sekunder så att du kan se LED:en blinka.

## hint:never-on

LED:en har inte tänts. Kontrollera att dess långa ben sitter vid motståndet.

## hint:never-off

LED:en förblir tänd. Kontrollera att kondensatorerna är inställda på 22 µF.

## deeper:two-halves

En 556 är två 555-timers i en krets, med gemensam ström. Den första har ett 22 kΩ-motstånd, så den blinkar ungefär dubbelt så fort som den andra, som har ett 47 kΩ-motstånd. ICM7556 är den strömsnåla CMOS-versionen, med samma ben.
