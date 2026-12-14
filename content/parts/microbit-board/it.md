<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile micro:bit** è una scheda a 3,3 V fatta per imparare. Sul davanti ha 25 LED rossi in una griglia 5 × 5 e due pulsanti, A e B. Dentro ci sono un accelerometro, che sente l'inclinazione e gli scossoni, una bussola e un sensore di temperatura. Durante un'esecuzione imposti l'inclinazione, lo scuotimento, la direzione della bussola e la temperatura con i suoi stimoli.

I suoi pin sono piazzole dorate lungo il bordo in basso. Gli anelli grandi, 0, 1, 2, 3V e GND, sono quelli facili da collegare; le piazzole piccole sono gli altri pin. Sta sul banco accanto alla breadboard. Tieni i 5 V lontani dai suoi pin.

La programmi in MicroPython: comincia con `from microbit import *`, poi `display.show(Image.HEART)`, `button_a.is_pressed()` o `accelerometer.get_x()`.
