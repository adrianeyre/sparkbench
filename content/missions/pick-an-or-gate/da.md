## title

Vælg en OR-port

## summary

Enhver OR-chip tænder en LED, når du holder en af knapperne nede.

## complete

OR-chippen tænder LED'en, når en af knapperne holdes nede. En dørklokke med to døre virker på den måde. 74HCT32, 74LS32 og CD4071 giver alle de samme svar.

## step:add-chip

To **trykknapper** og deres 10 kΩ-modstande er klar. Tilføj en **OR-port**-chip hen over det midterste hul ved knapperne. Enhver OR-chip duer: en 74HCT32, en 74LS32 eller en CD4071.

## step:add-led

Tilføj en 330 Ω **modstand** og en grøn **LED** fra chippens udgang til −-siden. Tryk på **Kør** og hold kun den første knap nede. LED'en tænder.

## hint:needs-gate

Træk port-chippen fra skuffen **Dele** hen til det midterste hul på printet.

## hint:short-circuit

Plussiden og minussiden er forbundet direkte. Fjern ledningen, der forbinder dem.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:led-off-when-it-should-be-on

LED'en er slukket. Tjek, at chippen har strøm, at den sidder, hvor spøgelsestippet viser, og at LED'en vender den rigtige vej.

## deeper:truth-table

OR er høj, når en indgang er høj:

- A lav, B lav: lav
- A høj, B lav: høj
- A lav, B høj: høj
- A høj, B høj: høj
