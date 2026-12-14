<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **micro:bit-lignende kort** er et 3,3 V-kort laget for læring. På framsiden har det 25 røde LED-er i et rutenett på 5 × 5 og to knapper, A og B. Inni er det et akselerometer, som kjenner helning og risting, et kompass og en temperatursensor. Under en kjøring stiller du inn helning, risting, kompassretning og temperatur med stimuliene.

Pinnene er gullfargede felt langs den nederste kanten. De store ringene, 0, 1, 2, 3V og GND, er de som er lette å koble til; de små feltene er de andre pinnene. Det står på benken ved siden av koblingsbrettet. Hold 5 V unna pinnene.

Du programmerer det i MicroPython: begynn med `from microbit import *`, og så `display.show(Image.HEART)`, `button_a.is_pressed()` eller `accelerometer.get_x()`.
