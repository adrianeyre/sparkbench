<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **hastighedssensor** er en optisk sensor med en spalte og et indkoderhjul med 20 slidser. En infrarød LED lyser hen over spalten til en fototransistor, og en LM393-komparator gør det til et rent digitalt signal. Når hjulet drejer, går **OUT** høj, mens en vinge blokerer lyset, og lav, mens en slids lukker det igennem.

Printet har tre ben: VCC, GND og OUT og kører på 4,5 V til 5,5 V. Hjulet giver **20 pulser pr. omgang**, så et board, der tæller dem (helst med et interrupt), kan regne hastigheden ud: pulser på ét sekund ÷ 20 × 60 giver omdrejninger i minuttet.

Den passer til at måle en robots hjulhastighed og tilbagelagte afstand, ventilatorhastighed og omdrejningstællere.
