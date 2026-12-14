## title

Velg en OR-port

## summary

Enhver OR-brikke tenner en LED når du holder inne en av knappene.

## complete

OR-brikken tenner LED-en når en av knappene holdes inne. En dørklokke med to dører fungerer slik. 74HCT32, 74LS32 og CD4071 gir alle de samme svarene.

## step:add-chip

To **trykknapper** og 10 kΩ-motstandene deres er klare. Legg til en **OR-port**-brikke over det midterste gapet, ved knappene. Enhver OR-brikke går: en 74HCT32, en 74LS32 eller en CD4071.

## step:add-led

Legg til en 330 Ω **motstand** og en grønn **LED** fra brikkens utgang til −-siden. Trykk på **Kjør** og hold inne bare den første knappen. LED-en tennes.

## hint:needs-gate

Dra port-brikken fra skuffen **Deler** til det midterste gapet på kortet.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:led-off-when-it-should-be-on

LED-en er av. Sjekk at brikken har strøm, at den sitter der spøkelseshintet viser, og at LED-en vender riktig vei.

## deeper:truth-table

OR er høy når en inngang er høy:

- A lav, B lav: lav
- A høy, B lav: høy
- A lav, B høy: høy
- A høy, B høy: høy
