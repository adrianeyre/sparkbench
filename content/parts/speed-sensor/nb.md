<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **hastighetssensoren** er en optisk gaffelsensor med et enkoderhjul med 20 spor. En infrarød LED lyser over sporet mot en fototransistor, og en LM393-komparator gjør det om til et rent digitalt signal. Når hjulet går rundt, går **OUT** høy mens en eike stenger lyset og lav mens et spor slipper det gjennom.

Kortet har tre pinner: VCC, GND og OUT, og går på 4,5 V til 5,5 V. Hjulet gir **20 pulser for hver runde**, så et kort som teller dem (helst med et avbrudd) regner ut farten: pulser på ett sekund ÷ 20 × 60 gir omdreininger i minuttet.

Den passer til å måle hjulfart og avstand på en robot, viftefart og turtellere.
