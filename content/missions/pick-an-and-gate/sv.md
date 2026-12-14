## title

Välj en AND-grind

## summary

Vilket AND-chip som helst tänder en LED bara när du håller båda knapparna.

## complete

AND-chippet kontrollerade båda knapparna. Håll bara en, och LED:en förblir mörk. 74HCT08, 74LS08 och CD4081 gör alla samma jobb, så vilken som helst av dem hade fungerat.

## step:add-chip

Två **tryckknappar** och deras 10 kΩ-motstånd är klara. Lägg till ett **AND-grind**-chip över mittgapet, vid knapparna. Vilket AND-chip som helst duger: ett 74HCT08, ett 74LS08 eller ett CD4081.

## step:add-led

Lägg till ett 330 Ω-**motstånd** och en grön **LED** från chippets utgång till −-sidan. Tryck på **Kör** och håll båda knapparna med **Tryck och håll**. LED:en lyser.

## hint:needs-gate

Dra grindchippet från lådan **Delar** till kortets mittgap.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-led

Dra en LED från lådan **Delar**.

## hint:led-off-when-it-should-be-on

LED:en är av. Kontrollera att chippet har ström, att det sitter där den genomskinliga ledtråden visar och att LED:en vetter åt rätt håll.

## deeper:many-chips

Samma jobb finns i flera chip. **74HCT08** och **74LS08** är chip i 74-serien från två olika familjer. **CD4081** är ett chip i 4000-serien. De behöver lite olika matningsspänningar och ger en lite olika hög nivå, men var och ett har fyra AND-grindar inuti.
