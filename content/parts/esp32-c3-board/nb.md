<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **ESP32-C3-lignende kort** er et bitte lite 3,3 V-kort bygget rundt ESP32-C3-brikken. I motsetning til den større ESP32 har det én RISC-V-prosessorkjerne, Wi-Fi og Bluetooth LE, og sin egen USB, med en liten keramisk antenne i den ene enden.

Det har 13 GPIO-pinner, og GPIO 0 til 4 kan lese analoge spenninger. BOOT-knappen er koblet til GPIO 9, så programmet ditt kan lese den som en knapp (trykket er LOW). Den blå LED-en er på GPIO 8 og lyser når den pinnen er LOW. Hold 5 V-signaler unna pinnene.

Bruk det, i C eller MicroPython, til små Wi-Fi-dingser som en dørklokkeknapp som sender en melding til nettverket. I Sparkbench er nettverket et late-som-nettverk inne i nettleseren din.
