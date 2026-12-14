## title

Module-uitgangen in rust

## summary

Elke module merkt niets bijzonders. Voorspel de spanning op de OUT-pin, of de stroom die de module door een led laat gaan.

## question:flame-at-rest

Een vlamsensormodule heeft een voeding van 5 V en ziet geen vlam. Hoeveel spanning staat er op de OUT-pin?

## explain:flame-at-rest

Een vlamsensor trekt OUT alleen laag als hij een vlam ziet. In rust houdt een weerstand binnenin OUT omhoog op de voedingsspanning: 5 V.

## question:line-sensor-over-white

Een lijnvolgsensor heeft een voeding van 5 V en zit 10 cm boven gewoon papier. Hoeveel spanning staat er op de OUT-pin?

## explain:line-sensor-over-white

De sensor trekt OUT alleen laag als hij heel dicht bij een oppervlak is. Op 10 cm houdt een weerstand binnenin OUT omhoog op de voedingsspanning: 5 V.

## question:knock-at-rest

Een klopsensormodule heeft een voeding van 5 V en niemand klopt. Hoeveel spanning staat er op de OUT-pin?

## explain:knock-at-rest

Een klopsensor trekt OUT laag als hij een klop voelt. In rust houdt een weerstand OUT omhoog op de voedingsspanning: 5 V.

## question:reed-module-no-magnet

Een reedschakelaarmodule heeft een voeding van 3,3 V en er is geen magneet in de buurt. Hoeveel spanning staat er op de OUT-pin?

## explain:reed-module-no-magnet

Een magneet trekt OUT laag door de reedschakelaar te sluiten. Zonder magneet houdt een weerstand OUT omhoog op de voedingsspanning: 3,3 V.

## question:heat-switch-cool

Een warmteschakelaarmodule houdt OUT laag in een koele kamer. Een weerstand van 330 Ω en een rode led lopen van de voeding van 5 V naar OUT. De led laat ongeveer 1,8 V vallen. Welke stroom loopt er?

## explain:heat-switch-cool

In een koele kamer verbindt de schakelaar van de module OUT met de massa, dus de stroom heeft een weg terug. Over de weerstand staat 5 − 1,8 = 3,2 V. 3,2 V ÷ 330 Ω is ongeveer 9,7 mA.

## question:gas-in-clean-air

Een gassensormodule houdt OUT laag in schone lucht. Een weerstand van 470 Ω en een rode led lopen van de voeding van 9 V naar OUT. De led laat ongeveer 1,8 V vallen. Welke stroom loopt er?

## explain:gas-in-clean-air

In schone lucht verbindt de schakelaar van de module OUT met de massa. Over de weerstand staat 9 − 1,8 = 7,2 V. 7,2 V ÷ 470 Ω is ongeveer 15 mA.

## question:water-module-dry

Een watersensormodule houdt OUT laag zolang de pads droog zijn. Een weerstand van 1 kΩ en een rode led lopen van de voeding van 5 V naar OUT. De led laat ongeveer 1,8 V vallen. Welke stroom loopt er?

## explain:water-module-dry

Zolang de pads droog zijn, verbindt de schakelaar van de module OUT met de massa. Over de weerstand staat 5 − 1,8 = 3,2 V. 3,2 V ÷ 1000 Ω is 3,2 mA.

## question:voltage-module-on-nine

Een spanningssensormodule meet een batterij van 9 V. Hij deelt de spanning door 5. Hoeveel spanning staat er op de S-pin?

## explain:voltage-module-on-nine

De twee weerstanden van de module verdelen de batterijspanning in een verhouding van 4 tot 1. De S-pin krijgt een vijfde van 9 V: 1,8 V.
