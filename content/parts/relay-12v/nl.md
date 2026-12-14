<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **relais** is een schakelaar die door een elektromagneet wordt bediend. Deze heeft een spoel van 12 V: als er ongeveer 12 V over de spoel staat, trekt hij een metalen arm over en wisselt de schakelaar.

Het is een klein doosje met twee spoelpinnen en drie schakelpinnen: COM (gemeenschappelijk), NO (normaal open) en NC (normaal gesloten). COM is verbonden met NC als de spoel uit staat en met NO als hij aan staat. De spoel heeft meer stroom nodig dan een chippin kan geven, dus stuur hem aan via een transistor, met een diode over de spoel om de piek op te vangen als hij uitschakelt.

Gebruik het om een 12 V-schakeling een andere, aparte en grotere belasting te laten schakelen.
