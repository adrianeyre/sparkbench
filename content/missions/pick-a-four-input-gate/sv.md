## title

Välj en grind med fyra ingångar

## summary

En AND med fyra ingångar tänder en LED bara när alla fyra brytare är på.

## complete

AND med 4 ingångar behöver alla fyra brytare på. Grindar med fyra ingångar finns som AND, NAND, OR och NOR, i serierna 74HC och CD4000.

## step:add-chip

En **DIP-switch** med fyra brytare är klar, alla på. Lägg till ett grindchip med fyra ingångar över mittgapet. Det här uppdraget använder AND-grinden, 74HC21. CD4082 är samma grind i 4000-serien.

## step:add-led

Lägg till ett 330 Ω-**motstånd** och en grön **LED** från chippets utgång till −-sidan. Tryck på **Kör**. Alla fyra ingångarna är höga, så LED:en lyser.

## hint:needs-gate

Dra grindchippet med 4 ingångar från lådan **Delar** till mittgapet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-led

Dra en LED från lådan **Delar**.

## hint:led-off-when-it-should-be-on

LED:en är av. Kontrollera att alla fyra brytare är på och att chippet är AND-grinden (74HC21).

## deeper:unused

En grind med 4 ingångar har inga lediga ingångar: alla fyra måste sättas. På ett riktigt chip kan en ingång som lämnats öppen fånga upp brus. Håll alltid varje ingång hög eller låg.
