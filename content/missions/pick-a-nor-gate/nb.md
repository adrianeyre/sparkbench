## title

Velg en NOR-port

## summary

Enhver NOR-brikke holder en LED tent, til du holder inne en av knappene.

## complete

NOR betyr «ikke OR». LED-en er bare tent når ingen knapp holdes inne. 74HCT02 og CD4001 gjør begge dette, selv om pinnene deres sitter forskjellige steder.

## step:add-chip

To **trykknapper** og 10 kΩ-motstandene deres er klare. Legg til en **NOR-port**-brikke over det midterste gapet, ved knappene. Enhver NOR-brikke går: en 74HCT02 eller en CD4001.

## step:add-led

Legg til en 330 Ω **motstand** og en grønn **LED** fra brikkens utgang til −-siden. Trykk på **Kjør**. Uten at noen knapp holdes inne, er LED-en tent. Hold inne en av knappene, og den slukker.

## hint:needs-gate

Dra port-brikken fra skuffen **Deler** til det midterste gapet på kortet.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:led-off-when-it-should-be-on

LED-en er av. Sjekk at brikken har strøm, at den sitter der spøkelseshintet viser, og at LED-en vender riktig vei.

## deeper:pins

74HCT02 har utgangen først, på pinne 1. CD4001 har inngangene først, på pinne 1 og 2. Les alltid databladet for brikken du har i hånden. Ikke regn med at alle porter har samme oppsett.
