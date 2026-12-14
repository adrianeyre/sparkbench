## title

Välj en XOR-grind

## summary

Vilket XOR-chip som helst tänder en lysdiod när de två knapparna är olika.

## complete

XOR betyder ”exklusivt ELLER”. Lysdioden tänds när exakt en knapp hålls ner. Om båda hålls ner, eller ingen, förblir den mörk. 74HCT86 och CD4070 fungerar båda så här.

## step:add-chip

Två **tryckknappar** och deras 10 kΩ-motstånd är klara. Lägg till ett **XOR-grind**-chip över mittgapet, vid knapparna. Vilket XOR-chip som helst går bra: ett 74HCT86 eller ett CD4070.

## step:add-led

Lägg till ett 330 Ω **motstånd** och en grön **lysdiod** från chipets utgång till −sidan. Tryck på **Kör** och håll bara den första knappen. Lysdioden tänds.

## hint:needs-gate

Dra grindchipet från lådan **Delar** till kortets mittgap.

## hint:short-circuit

Plus- och minussidan är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-led

Dra en lysdiod från lådan **Delar**.

## hint:led-off-when-it-should-be-on

Lysdioden är släckt. Kontrollera att chipet har ström, att det sitter där spökhintet visar, och att lysdioden vänder rätt håll.

## deeper:checking-bits

XOR berättar när två bitar skiljer sig. Datorer använder det för att lägga ihop bitar och för att kontrollera att två tal är lika: om varje XOR-utgång är låg är talen lika.
