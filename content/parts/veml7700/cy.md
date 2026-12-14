<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Synhwyrydd golau sy'n mesur mewn lux yw'r **VEML7700**, o olau gwan ystafell dywyll (tua 0.004 lx y cyfrif) i heulwen lachar (tua 120 000 lx). Mae gan ei ffotodeuod hidlydd sy'n cyfateb i'r llygad dynol, ac mae ail sianel wen yn gweld yr holl olau gweladwy.

Mae gan y bwrdd bum pin: VIN, 3Vo, GND, SCL ac SDA. Mae ei reolydd yn gadael iddo redeg o 3.3 V neu 5 V, a 3Vo yw allbwn y rheolydd hwnnw. Mae bob amser yn ateb yn y cyfeiriad I2C 0x10. Mae bwrdd yn dewis cynnydd ac amser integreiddio: mae amser hirach a chynnydd uwch yn gweld golau gwannach.

Mae'n addas ar gyfer mesuryddion golau, goleuadau planhigion a dangosyddion sy'n dilyn disgleirdeb ystafell.
