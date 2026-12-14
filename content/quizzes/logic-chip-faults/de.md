## title

Fehler bei Logikchips

## summary

Zähler, Flipflops, Puffer und Optokoppler haben je einen Fehler. Finde ihn.

## question:counter-clear-high

Der Takt blinkt, aber die LEDs des Zählers ändern sich nie. Welcher Draht ist falsch?

## hint:counter-clear-high

Der Clear-Eingang eines Zählers muss low bleiben, damit er zählt.

## explain:counter-clear-high

Der zusätzliche Draht hält den Clear-Eingang des Zählers auf high. Ein Zähler, der im Clear gehalten wird, kann nicht zählen: Seine Ausgänge bleiben low.

## question:counter-unpowered

Der Takt blinkt, aber die LEDs des Zählers bleiben dunkel. Welcher Draht ist falsch?

## hint:counter-unpowered

Pin 14 ist die +-Versorgung des Chips.

## explain:counter-unpowered

Der Draht zu Pin 14 ist eine Spalte daneben, also hat der Zähler keinen Strom.

## question:flip-flop-no-feedback

Das Flipflop soll seine LED mit halber Taktgeschwindigkeit blinken lassen. Die LED bleibt dunkel. Welcher Draht ist das Problem?

## hint:flip-flop-no-feedback

Der Ausgang Q̄ wird auf den Eingang D zurückgeführt.

## explain:flip-flop-no-feedback

Der Draht von D (Pin 2) ist aus seiner Reihe gerutscht. Ohne etwas an D kippt das Flipflop nicht um.

## question:flip-flop-ground-wrong

Der gelbe Takt blinkt, aber die LED des Flipflops bleibt dunkel. Welcher Draht ist falsch?

## hint:flip-flop-ground-wrong

Pin 7 ist die −-Versorgung des Chips.

## explain:flip-flop-ground-wrong

Der Draht von Pin 7 geht an die +-Schiene. Beide Versorgungspins liegen an +, also hat das Flipflop keinen Strom.

## question:schmitt-nand-disabled

Dieser Schmitt-NAND-Blinker soll seine LED blinken lassen. Die LED bleibt dunkel. Welches Bauteil ist falsch eingestellt?

## hint:schmitt-nand-disabled

Der Schalter aktiviert das Gatter.

## explain:schmitt-nand-disabled

Der Aktivierungsschalter ist aus. Ist ein Eingang low, bleibt der NAND-Ausgang high, also läuft der Takt nicht.

## question:buffer-unpowered

Der Sensor liest hell, aber die LED des Puffers bleibt dunkel. Welcher Draht ist falsch?

## hint:buffer-unpowered

Pin 1 ist die +-Versorgung dieses Chips.

## explain:buffer-unpowered

Der Draht zu Pin 1 ist eine Spalte daneben, also hat der Puffer keinen Strom.

## question:buffer-led-backwards

Der Ausgang eines 74HC4050-Puffers ist high, aber seine LED bleibt dunkel. Was ist falsch?

## hint:buffer-led-backwards

Prüfe, in welche Richtung die LED zeigt.

## explain:buffer-led-backwards

Die LED sitzt falsch herum, also fließt kein Strom.

## question:opto-input-open

Der Schalter ist an, aber die LED des Optokopplers bleibt dunkel. Welcher Draht ist das Problem?

## hint:opto-input-open

Die innere LED des Chips braucht einen Weg zurück nach −.

## explain:opto-input-open

Der Draht von der Kathode des Chips (Pin 2) nach − ist aus seiner Reihe gerutscht. Die innere LED hat keinen Rückweg, also leuchtet sie nie, und nichts überquert die Lücke.

## question:opto-weak-input

Der Schalter ist an, aber die Ausgangs-LED dieses 4N35 ist fast dunkel. Welches Bauteil hat den falschen Wert?

## hint:opto-weak-input

Lies den Wert des Eingangswiderstands ab.

## explain:opto-weak-input

Der Eingangswiderstand hat 1 MΩ, also fließen nur ein paar µA in der inneren LED des Chips. Fast kein Licht überquert die Lücke.
