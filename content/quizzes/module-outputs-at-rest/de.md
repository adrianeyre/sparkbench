## title

Modulausgänge im Ruhezustand

## summary

Jedes Modul bemerkt nichts Ungewöhnliches. Sage die Spannung an seinem OUT-Pin voraus oder den Strom, den es durch eine LED fließen lässt.

## question:flame-at-rest

Ein Flammensensor-Modul hat 5 V Versorgung und sieht keine Flamme. Wie hoch ist die Spannung an seinem OUT-Pin?

## explain:flame-at-rest

Ein Flammensensor zieht OUT nur herunter, wenn er eine Flamme sieht. In Ruhe hält ein Widerstand im Inneren OUT oben auf der Versorgungsspannung: 5 V.

## question:line-sensor-over-white

Ein Linienfolge-Sensor hat 5 V Versorgung und sitzt 10 cm über einfachem Papier. Wie hoch ist die Spannung an seinem OUT-Pin?

## explain:line-sensor-over-white

Der Sensor zieht OUT nur herunter, wenn er sehr nah an einer Fläche ist. Bei 10 cm hält ein Widerstand im Inneren OUT oben auf der Versorgungsspannung: 5 V.

## question:knock-at-rest

Ein Klopfsensor-Modul hat 5 V Versorgung und niemand klopft. Wie hoch ist die Spannung an seinem OUT-Pin?

## explain:knock-at-rest

Ein Klopfsensor zieht OUT herunter, wenn er ein Klopfen spürt. In Ruhe hält ein Widerstand OUT oben auf der Versorgungsspannung: 5 V.

## question:reed-module-no-magnet

Ein Reedschalter-Modul hat 3,3 V Versorgung und kein Magnet ist in der Nähe. Wie hoch ist die Spannung an seinem OUT-Pin?

## explain:reed-module-no-magnet

Ein Magnet zieht OUT herunter, indem er den Reedschalter schließt. Ohne Magnet hält ein Widerstand OUT oben auf der Versorgungsspannung: 3,3 V.

## question:heat-switch-cool

Ein Wärmeschalter-Modul hält OUT in einem kühlen Raum auf Low. Ein 330-Ω-Widerstand und eine rote LED liegen zwischen der 5-V-Versorgung und OUT. Die LED verbraucht etwa 1,8 V. Welcher Strom fließt?

## explain:heat-switch-cool

In einem kühlen Raum verbindet der Schalter des Moduls OUT mit Masse, also hat der Strom einen Weg nach Hause. Am Widerstand liegen 5 − 1,8 = 3,2 V. 3,2 V ÷ 330 Ω sind etwa 9,7 mA.

## question:gas-in-clean-air

Ein Gassensor-Modul hält OUT in sauberer Luft auf Low. Ein 470-Ω-Widerstand und eine rote LED liegen zwischen der 9-V-Versorgung und OUT. Die LED verbraucht etwa 1,8 V. Welcher Strom fließt?

## explain:gas-in-clean-air

In sauberer Luft verbindet der Schalter des Moduls OUT mit Masse. Am Widerstand liegen 9 − 1,8 = 7,2 V. 7,2 V ÷ 470 Ω sind etwa 15 mA.

## question:water-module-dry

Ein Wassersensor-Modul hält OUT auf Low, solange seine Kontaktflächen trocken sind. Ein 1-kΩ-Widerstand und eine rote LED liegen zwischen der 5-V-Versorgung und OUT. Die LED verbraucht etwa 1,8 V. Welcher Strom fließt?

## explain:water-module-dry

Solange die Kontaktflächen trocken sind, verbindet der Schalter des Moduls OUT mit Masse. Am Widerstand liegen 5 − 1,8 = 3,2 V. 3,2 V ÷ 1000 Ω sind 3,2 mA.

## question:voltage-module-on-nine

Ein Spannungssensor-Modul misst eine 9-V-Batterie. Es teilt die Spannung durch 5. Wie hoch ist die Spannung an seinem S-Pin?

## explain:voltage-module-on-nine

Die beiden Widerstände des Moduls teilen die Batteriespannung im Verhältnis 4 zu 1. Der S-Pin bekommt ein Fünftel von 9 V: 1,8 V.
