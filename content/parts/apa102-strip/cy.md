<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Rhes o LEDau lliw yw **stribed LED APA102**, pob un â'i sglodyn bach ei hun. Yn wahanol i stribed arddull WS2812B, mae ganddo ddwy wifren fewnbwn: **CI**, cloc, a **DI**, y data. Mae hynny'n ei wneud yn SPI: mae pob did yn cael ei ddarllen pan fydd y cloc yn tician, felly does dim rhaid i'r amseru fod yn union a gall y LEDau gael eu diweddaru'n gyflym iawn.

Mae ffrâm yn dechrau â 32 did sero. Yna mae pob LED yn cymryd 32 did: disgleirdeb o 0 i 31, yna glas, gwyrdd a choch. Mae'r LED cyntaf yn cadw'r ffrâm gyntaf ac yn pasio'r gweddill ymlaen.

Mae stribedi hir yn tynnu llawer o gerrynt, felly rhowch eu cyflenwad 5 V eu hunain iddyn nhw ac uno ei ddaear â daear y bwrdd.

Fe'i defnyddir ar gyfer effeithiau golau cyflym a dangosyddion dyfalbarhad golwg (persistence of vision).
