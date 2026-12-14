## title

Välj en NOR-grind

## summary

Vilket NOR-chip som helst håller en lysdiod tänd, tills du håller ner någon av knapparna.

## complete

NOR betyder ”inte OR”. Lysdioden är bara tänd när ingen knapp hålls ner. 74HCT02 och CD4001 gör båda det, trots att deras stift sitter på olika ställen.

## step:add-chip

Två **tryckknappar** och deras 10 kΩ-motstånd är klara. Lägg till ett **NOR-grind**-chip över det mittersta gapet, vid knapparna. Vilket NOR-chip som helst går: ett 74HCT02 eller ett CD4001.

## step:add-led

Lägg till ett 330 Ω **motstånd** och en grön **lysdiod** från chipets utgång till −-sidan. Tryck på **Kör**. Utan någon knapp nedhållen är lysdioden tänd. Håll ner någon av knapparna så släcks den.

## hint:needs-gate

Dra grindchipet från lådan **Delar** till det mittersta gapet på kortet.

## hint:short-circuit

Plussidan och minussidan är kopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:needs-led

Dra en LED från lådan **Delar**.

## hint:led-off-when-it-should-be-on

Lysdioden är släckt. Kontrollera att chipet har ström, att det sitter där spöktipset visar och att lysdioden vetter åt rätt håll.

## deeper:pins

74HCT02 har utgången först, på stift 1. CD4001 har ingångarna först, på stift 1 och 2. Läs alltid databladet för chipet du har i handen. Räkna inte med att alla grindar har samma uppbyggnad.
