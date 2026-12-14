<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i Digispark-stil** er et lillebitte board bygget omkring ATtiny85, en chip med otte ben. Det har intet USB-stik: enden af boardet er formet som et USB-stik, så det sættes direkte i en computer.

Det har seks ben, P0 til P5, og ingen seriel port. I stedet gør DigiKeyboard-biblioteket det til et **USB-tastatur**: et program kan skrive tekst og trykke på taster på computeren. DigiKeyboard.delay venter og holder imens USB i live.

P3 og P4 bærer USB-signalerne; P3 har en pull-up på 1,5 kΩ, så den læser HIGH, når intet er forbundet. Dets LED sidder på P1. Giv det strøm fra USB eller med 7–16 V på VIN.
