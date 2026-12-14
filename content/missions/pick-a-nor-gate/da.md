## title

Vælg en NOR-port

## summary

Enhver NOR-chip holder en LED tændt, indtil du holder en af knapperne nede.

## complete

NOR betyder "ikke OR". LED'en lyser kun, når ingen knap holdes nede. 74HCT02 og CD4001 gør begge det, selvom deres ben sidder forskellige steder.

## step:add-chip

To **trykknapper** og deres 10 kΩ-modstande er klar. Tilføj en **NOR-port**-chip hen over det midterste hul ved knapperne. Enhver NOR-chip duer: en 74HCT02 eller en CD4001.

## step:add-led

Tilføj en 330 Ω **modstand** og en grøn **LED** fra chippens udgang til −-siden. Tryk på **Kør**. Når ingen knap holdes nede, lyser LED'en. Hold en af knapperne nede, og den slukker.

## hint:needs-gate

Træk port-chippen fra skuffen **Dele** hen til det midterste hul på printet.

## hint:short-circuit

Plussiden og minussiden er forbundet direkte. Fjern ledningen, der forbinder dem.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:led-off-when-it-should-be-on

LED'en er slukket. Tjek, at chippen har strøm, at den sidder, hvor spøgelsestippet viser, og at LED'en vender den rigtige vej.

## deeper:pins

74HCT02 har sin udgang først, på ben 1. CD4001 har sine indgange først, på ben 1 og 2. Læs altid databladet for den chip, du har i hånden. Regn ikke med, at alle porte har samme opbygning.
