## title

Einen Motor antreiben

## summary

Ein Transistor schaltet einen Motor, und eine Diode fängt den Stoß ab, wenn er stoppt.

## overview

Ein Motor braucht viel mehr Strom als eine LED. Ein kleiner Schalter oder ein Mikrocontroller-Pin kann ihn nicht tragen. Also übernimmt ein **Transistor** die schwere Arbeit. Ein winziger Strom in seine Basis lässt einen großen Strom durch den Motor fließen.

Ein Motor ist auch eine Drahtspule. Wenn du den Strom abschaltest, drückt die Spule zurück. Sie erzeugt eine kurze, hohe Spannungsspitze. Das ist der **Stoß**. Er kann den Transistor kaputt machen.

Eine **Freilaufdiode** löst das. Sie sitzt über dem Motor, falsch herum. Normalerweise tut sie nichts. Wenn der Stoß kommt, gibt sie dem Strom einen sicheren Weg um die Spule herum.

## components

- **Batteriepack**: 4 × AA-Zellen, etwa 6 V.
- **Schalter**: steht für einen Taster oder einen Mikrocontroller-Pin. Er startet aus.
- **Basiswiderstand**: 2,2 kΩ. Er begrenzt den Basisstrom.
- **Darlington-Transistor**: ein TIP120. Er schaltet den Motor.
- **Gleichstrommotor**: die Last.
- **Gleichrichterdiode**: die Freilaufdiode, über dem Motor.

## circuit

Drücke **Start**. Der Motor steht still.

Wähle den Schalter aus und hake **Schalter an** an. Der Motor läuft an. Das dauert einen Moment, denn er muss Gewicht bewegen.

Schalte wieder aus. Der Motor läuft aus, bis er steht. Die Diode nimmt den Stoß auf, also bleibt der Transistor sicher.

## maths

Der Basiswiderstand legt den Basisstrom fest. Der Darlington braucht etwa 1,4 V:

$$ I_B = (V − 1.4) / R_B $$

Das sind etwa {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. Der Transistor macht daraus einen viel größeren Motorstrom.

Ein drehender Motor erzeugt seine eigene Spannung, die **Gegenspannung**. Sie drückt gegen die Batterie. Ein laufender Motor nimmt also weniger Strom auf als ein blockierter. Gerade nimmt der Motor {{ I(motor) }} auf, und seine Leistung ist {{ P(motor) }}.

## deeper:speed

Um die Drehzahl eines Motors zu ändern, schaltest du ihn sehr schnell ein und aus. Das nennt man **PWM**. Ist er die Hälfte der Zeit an, bekommt der Motor etwa die halbe Leistung. Die Diode ist hier noch wichtiger, weil der Stoß in jedem Zyklus auftritt.
