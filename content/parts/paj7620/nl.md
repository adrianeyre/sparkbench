<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **PAJ7620** is een gebarensensor. Een infraroodled verlicht je hand en een piepkleine camera met een eigen processor kijkt ernaar, op ongeveer 5 tot 15 cm afstand. Hij herkent negen gebaren: omhoog, omlaag, links, rechts, ernaartoe, eraf, een cirkel met de klok mee, een cirkel tegen de klok in en zwaaien.

Het printje heeft vijf pinnen: VCC, GND, SCL, SDA en INT. Dankzij de spanningsregelaar werkt hij op 3,3 V of 5 V. Hij antwoordt op I2C-adres 0x73, en INT wordt laag elke keer dat hij een gebaar ziet, zodat het board kan vragen welk.

Hij past bij schakelaars zonder aanraken, lampen en muziekspelers die je bestuurt met een zwaai van je hand.
