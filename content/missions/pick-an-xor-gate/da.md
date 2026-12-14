## title

Vælg en XOR-port

## summary

Enhver XOR-chip tænder en LED, når de to knapper er forskellige.

## complete

XOR betyder “eksklusiv ELLER”. LED’en lyser, når præcis én knap holdes nede. Hvis begge holdes nede, eller ingen af dem, forbliver den mørk. 74HCT86 og CD4070 virker begge sådan.

## step:add-chip

To **trykknapper** og deres 10 kΩ-modstande er klar. Tilføj en **XOR-port**-chip henover midtergabet, ved knapperne. Enhver XOR-chip duer: en 74HCT86 eller en CD4070.

## step:add-led

Tilføj en 330 Ω **modstand** og en grøn **LED** fra chippens udgang til −siden. Tryk på **Kør** og hold kun den første knap nede. LED’en lyser.

## hint:needs-gate

Træk port-chippen fra skuffen **Dele** til boardets midtergab.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:led-off-when-it-should-be-on

LED’en er slukket. Tjek, at chippen har strøm, at den sidder, hvor spøgelseshintet viser, og at LED’en vender den rigtige vej.

## deeper:checking-bits

XOR fortæller dig, når to bits er forskellige. Computere bruger den til at lægge bits sammen og til at tjekke, at to tal er ens: hvis alle XOR-udgange er lave, er tallene ens.
