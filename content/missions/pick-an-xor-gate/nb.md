## title

Velg en XOR-port

## summary

Alle XOR-brikker tenner en LED når de to knappene er forskjellige.

## complete

XOR betyr «eksklusiv ELLER». LED-en lyser når nøyaktig én knapp holdes inne. Hvis begge holdes inne, eller ingen, forblir den mørk. 74HCT86 og CD4070 virker begge på denne måten.

## step:add-chip

To **trykknapper** og 10 kΩ-motstandene deres er klare. Legg til en **XOR-port**-brikke over midtgapet, ved knappene. Hvilken som helst XOR-brikke duger: en 74HCT86 eller en CD4070.

## step:add-led

Legg til en 330 Ω **motstand** og en grønn **LED** fra utgangen på brikken til −siden. Trykk på **Kjør** og hold bare den første knappen inne. LED-en lyser.

## hint:needs-gate

Dra port-brikken fra skuffen **Deler** til midtgapet på kortet.

## hint:short-circuit

Pluss- og minussiden er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:led-off-when-it-should-be-on

LED-en er av. Sjekk at brikken har strøm, at den sitter der spøkelseshintet viser, og at LED-en vender riktig vei.

## deeper:checking-bits

XOR forteller deg når to biter er forskjellige. Datamaskiner bruker den til å legge sammen biter og til å sjekke at to tall er like: hvis alle XOR-utgangene er lave, er tallene like.
