## title

Summen mit Quad-Operationsverstärker und Komparator

## summary

Der TL074 folgt den Regeln des LM324. Der LM2903 und der LM2901 ziehen ihre Ausgänge auf low.

## question:tl074-follower

Ein Operationsverstärker in einem TL074 ist ein Folger. Sein Eingang kommt von 10 kΩ über 20 kΩ an 9 V. Wie groß ist die Spannung an seinem Ausgang (Pin 1)?

## explain:tl074-follower

Der Eingang beträgt zwei Drittel von 9 V: 6 V. Der Folger kopiert ihn, also beträgt der Ausgang 6 V.

## question:tl074-gain-load

Ein Operationsverstärker in einem TL074 hat eine Verstärkung von 2 und einen Eingang von 1,5 V. Welcher Strom fließt durch eine 2,2-kΩ-Last an seinem Ausgang?

## explain:tl074-gain-load

Der Ausgang beträgt 2 × 1,5 V = 3 V. Die Last führt 3 V ÷ 2200 Ω, etwa 1,4 mA.

## question:lm2903-plus

Der +-Eingang eines LM2903 kommt von 10 kΩ über 4,7 kΩ an 9 V. Wie groß ist die Spannung an seinem +-Eingang?

## explain:lm2903-plus

Die 4,7 kΩ bekommen 4,7 ÷ 14,7 von 9 V, also etwa 2,9 V.

## question:lm2903-led

Der +-Eingang des LM2903 (2,9 V) liegt unter seinem −-Eingang (4,5 V), also zieht sein Ausgang auf low. Eine gelbe LED und 1 kΩ hängen von +9 V am Ausgang. Welcher Strom fließt durch die LED?

## explain:lm2903-led

Ein Ausgang auf low wirkt wie ein Schalter nach −. Der Widerstand bekommt etwa 9 − 1,8 = 7,2 V, also sind 7,2 V ÷ 1000 Ω etwa 7,2 mA.

## question:lm2901-led

Ein LM2901 ist genauso aufgebaut, mit seiner grünen LED an 470 Ω. Sein Ausgang zieht auf low. Welcher Strom fließt durch die LED?

## explain:lm2901-led

Der Widerstand bekommt etwa 9 − 2 = 7 V, also sind 7 V ÷ 470 Ω etwa 15 mA.

## question:lm2901-resistor

Wie groß ist die Spannung am 470-Ω-Widerstand der LED, wenn der Ausgang des LM2901 low ist?

## explain:lm2901-resistor

Die grüne LED nimmt etwa 2 V der 9 V, und der Ausgang auf low nimmt fast nichts. Der Widerstand bekommt etwa 7 V.
