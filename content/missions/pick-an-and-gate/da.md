## title

Vælg en AND-port

## summary

En hvilken som helst AND-chip tænder en LED, kun når du holder begge knapper.

## complete

AND-chippen tjekkede begge knapper. Hold kun den ene, og LED'en forbliver mørk. 74HCT08, 74LS08 og CD4081 gør alle det samme arbejde, så hvilken som helst af dem ville have virket.

## step:add-chip

To **trykknapper** og deres 10 kΩ modstande er klar. Tilføj en **AND-port**-chip hen over midtergabet, ved knapperne. En hvilken som helst AND-chip duer: en 74HCT08, en 74LS08 eller en CD4081.

## step:add-led

Tilføj en 330 Ω **modstand** og en grøn **LED** fra chippens udgang til −-siden. Tryk på **Kør**, og hold begge knapper med **Tryk og hold**. LED'en lyser.

## hint:needs-gate

Træk port-chippen fra skuffen **Dele** til midtergabet på brættet.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:led-off-when-it-should-be-on

LED'en er slukket. Tjek, at chippen har strøm, at den sidder, hvor spøgelseshintet viser, og at LED'en vender den rigtige vej.

## deeper:many-chips

Det samme arbejde findes i flere chips. **74HCT08** og **74LS08** er chips i 74-serien fra to forskellige familier. **CD4081** er en chip i 4000-serien. De skal bruge lidt forskellige forsyningsspændinger og giver et lidt forskelligt højt niveau, men hver har fire AND-porte indeni.
