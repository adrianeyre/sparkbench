<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i micro:bit-stil** er et 3,3 V-board lavet til at lære med. På forsiden er der 25 røde LED'er i et 5 × 5-gitter og to knapper, A og B. Indeni er der et accelerometer, der mærker hældning og rysten, et kompas og en temperatursensor. Under en kørsel indstiller du hældning, rysten, kompaskurs og temperatur med dets stimuli.

Dets ben er guldpuder langs den nederste kant. De store ringe, 0, 1, 2, 3V og GND, er de nemme at forbinde; de små puder er de andre ben. Det ligger på Værkbænken ved siden af fumlebrættet. Hold 5 V væk fra dets ben.

Du programmerer det i MicroPython: start med `from microbit import *`, og brug så `display.show(Image.HEART)`, `button_a.is_pressed()` eller `accelerometer.get_x()`.
