## title

Velg en OG-port

## summary

Hvilken som helst OG-brikke tenner en LED bare når du holder begge knappene.

## complete

OG-brikken sjekket begge knappene. Hold bare den ene, og LED-en forblir mørk. 74HCT08, 74LS08 og CD4081 gjør alle den samme jobben, så hvilken som helst av dem ville fungert.

## step:add-chip

To **trykknapper** og 10 kΩ motstandene deres er klare. Legg til en **OG-port**-brikke over midtgapet, ved knappene. Hvilken som helst OG-brikke går: en 74HCT08, en 74LS08 eller en CD4081.

## step:add-led

Legg til en 330 Ω **motstand** og en grønn **LED** fra utgangen på brikken til −-siden. Trykk på **Kjør** og hold begge knappene med **Trykk og hold**. LED-en lyser.

## hint:needs-gate

Dra portbrikken fra skuffen **Deler** til midtgapet på brettet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:led-off-when-it-should-be-on

LED-en er av. Sjekk at brikken har strøm, at den sitter der spøkelseshintet viser, og at LED-en vender riktig vei.

## deeper:many-chips

Den samme jobben finnes i flere brikker. **74HCT08** og **74LS08** er brikker i 74-serien fra to ulike familier. **CD4081** er en brikke i 4000-serien. De trenger litt ulike forsyningsspenninger og gir et litt ulikt høyt nivå, men hver har fire OG-porter inni.
