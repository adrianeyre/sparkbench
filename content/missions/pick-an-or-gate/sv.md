## title

Välj en OR-grind

## summary

Vilket OR-chip som helst tänder en lysdiod när du håller ner någon av knapparna.

## complete

OR-chipet tänder lysdioden när någon av knapparna hålls ner. En dörrklocka med två dörrar fungerar så här. 74HCT32, 74LS32 och CD4071 ger alla samma svar.

## step:add-chip

Två **tryckknappar** och deras 10 kΩ-motstånd är klara. Lägg till ett **OR-grind**-chip över det mittersta gapet, vid knapparna. Vilket OR-chip som helst går: ett 74HCT32, ett 74LS32 eller ett CD4071.

## step:add-led

Lägg till ett 330 Ω **motstånd** och en grön **lysdiod** från chipets utgång till −-sidan. Tryck på **Kör** och håll bara ner den första knappen. Lysdioden tänds.

## hint:needs-gate

Dra grindchipet från lådan **Delar** till det mittersta gapet på kortet.

## hint:short-circuit

Plussidan och minussidan är kopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:needs-led

Dra en LED från lådan **Delar**.

## hint:led-off-when-it-should-be-on

Lysdioden är släckt. Kontrollera att chipet har ström, att det sitter där spöktipset visar och att lysdioden vetter åt rätt håll.

## deeper:truth-table

OR är hög när någon ingång är hög:

- A låg, B låg: låg
- A hög, B låg: hög
- A låg, B hög: hög
- A hög, B hög: hög
