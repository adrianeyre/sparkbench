<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **diodo láser** hace un fino haz rojo. Este es de 650 nm y 5 mW, en una pequeña cápsula metálica con tres patas.

Alimenta COM desde + a través de una resistencia, y une LD a −. Por debajo de unos 20 mA solo brilla. Por encima, emite láser, y ves el haz. Unos 30 mA es lo justo, así que usa 100 Ω con 5 V. Nunca lo uses sin resistencia: por encima de 40 mA se quema.

PD es un diminuto sensor de luz dentro de la cápsula. Su corriente sigue al láser, así que un controlador puede mantener la potencia estable.

Nunca mires dentro del haz.
