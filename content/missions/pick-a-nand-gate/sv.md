## title

Välj en NAND-grind

## summary

Vilket NAND-chip som helst håller en LED tänd, tills du håller båda knapparna.

## complete

NAND betyder ”inte AND”. Det är motsatsen till AND: LED:en är tänd om inte båda knapparna hålls ner. 74HCT00, 74LS00 och CD4011 fungerar alla på samma sätt.

## step:add-chip

Två **tryckknappar** och deras 10 kΩ-motstånd är klara. Lägg till ett **NAND-grind**-chip över mittgapet, vid knapparna. Vilket NAND-chip som helst duger: ett 74HCT00, ett 74LS00 eller ett CD4011.

## step:add-led

Lägg till ett 330 Ω-**motstånd** och en grön **LED** från chippets utgång till −-sidan. Tryck på **Kör**. Utan att hålla någon knapp är LED:en tänd. Håll båda knapparna så slocknar den.

## hint:needs-gate

Dra grindchippet från lådan **Delar** till kortets mittgap.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-led

Dra en LED från lådan **Delar**.

## hint:led-off-when-it-should-be-on

LED:en är av. Kontrollera att chippet har ström, att det sitter där den genomskinliga ledtråden visar och att LED:en vetter åt rätt håll.

## deeper:universal

En NAND-grind kan bygga alla andra grindar. Koppla ihop båda ingångarna på en och du har en NOT-grind. Sätt en NOT efter en NAND och du har en AND. Det är därför chiptillverkare älskar den.
