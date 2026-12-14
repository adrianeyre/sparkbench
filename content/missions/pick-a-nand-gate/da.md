## title

Vælg en NAND-port

## summary

En hvilken som helst NAND-chip holder en LED tændt, indtil du holder begge knapper.

## complete

NAND betyder “ikke AND”. Det er det modsatte af AND: LED'en er tændt, medmindre begge knapper holdes nede. 74HCT00, 74LS00 og CD4011 virker alle på samme måde.

## step:add-chip

To **trykknapper** og deres 10 kΩ modstande er klar. Tilføj en **NAND-port**-chip hen over midtergabet, ved knapperne. En hvilken som helst NAND-chip duer: en 74HCT00, en 74LS00 eller en CD4011.

## step:add-led

Tilføj en 330 Ω **modstand** og en grøn **LED** fra chippens udgang til −-siden. Tryk på **Kør**. Uden at holde nogen knap er LED'en tændt. Hold begge knapper, og den slukkes.

## hint:needs-gate

Træk port-chippen fra skuffen **Dele** til midtergabet på brættet.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:led-off-when-it-should-be-on

LED'en er slukket. Tjek, at chippen har strøm, at den sidder, hvor spøgelseshintet viser, og at LED'en vender den rigtige vej.

## deeper:universal

En NAND-port kan bygge alle andre porte. Forbind begge indgange på én, og du har en NOT-port. Sæt en NOT efter en NAND, og du har en AND. Det er derfor, chipproducenter elsker den.
