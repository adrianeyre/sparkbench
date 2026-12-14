<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **Digispark-lignende kort** er et bitte lite kort bygget rundt ATtiny85, en brikke med åtte pinner. Det har ingen USB-kontakt: enden av kortet er formet som en USB-plugg, så det går rett inn i en datamaskin.

Det har seks pinner, P0 til P5, og ingen seriell port. I stedet gjør DigiKeyboard-biblioteket det til et **USB-tastatur**: et program kan skrive tekst og trykke på taster på datamaskinen. DigiKeyboard.delay venter mens USB holdes i live.

P3 og P4 bærer USB-signalene; P3 har en pull-up på 1,5 kΩ, så den leser HIGH når ingenting er koblet til. LED-en er på P1. Gi det strøm fra USB, eller med 7–16 V på VIN.
