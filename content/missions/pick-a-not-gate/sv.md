## title

Välj en NOT-grind

## summary

Vilket NOT-chip som helst tänder en lysdiod tills du håller ned knappen.

## complete

En NOT-grind vänder sin ingång. Med knappen uppe är ingången låg, så utgången är hög och lysdioden tänds. 74HCT04, 74LS04 och CD4069 gör alla detta, sex gånger vardera.

## step:add-chip

En **tryckknapp** och dess 10 kΩ-motstånd är klara. Lägg till ett **NOT-grind**-chip över det mittersta gapet, vid knappen. Vilket NOT-chip som helst går bra: en 74HCT04, en 74LS04 eller en CD4069.

## step:add-led

Lägg till ett 330 Ω **motstånd** och en röd **lysdiod** från chippets utgång till −-sidan. Tryck på **Kör**. Knappen är uppe, så lysdioden lyser. Håll ned knappen så slocknar den.

## hint:needs-gate

Dra NOT-grind-chippet från lådan **Delar** till det mittersta gapet på kortet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-led

Dra en lysdiod från lådan **Delar**.

## hint:led-off-when-it-should-be-on

Lysdioden är släckt. Kontrollera att chippet har ström, att det sitter där spöktipset visar och att lysdioden vänder rätt håll.

## deeper:six

Ett hex-inverterchip rymmer sex NOT-grindar. Vi använder bara den första här. De andra fem står oanvända med oanslutna ingångar.
