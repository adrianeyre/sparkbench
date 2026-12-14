## title

Velg en D-vippe

## summary

En D-vippe kopierer en bryter bare når du trykker på klokkeknappen, og husker den så.

## complete

D-vippen lagret én bit. Bryteren sa hva som skulle lagres, og klokkeknappen sa når. 74HCT74 og 74LS74 rommer to av disse hver.

## step:add-chip

En **vippebryter** (på) og en **trykknapp** er klare. Legg til en **D-vippe**-brikke over midtgapet, ved siden av dem. Hvilken som helst duger: en 74HCT74 eller en 74LS74, eller 74HC74.

## step:add-led

Legg til en 330 Ω **motstand** og en grønn **LED** fra Q-utgangen til −-siden. Trykk på **Kjør**. Trykk raskt på knappen med **Trykk og hold**, og slipp. LED-en lyser og blir stående på.

## hint:needs-chip

Dra D-vippe-brikken fra skuffen **Deler** til midtgapet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:bit-not-stored

LED-en er av. Er databryteren på? Trykk én gang på klokkeknappen og slipp.

## deeper:edge

En D-vippe kopierer D til Q bare i det øyeblikket klokken stiger. Ellers ignorerer den D. Slik holder den på en bit.
