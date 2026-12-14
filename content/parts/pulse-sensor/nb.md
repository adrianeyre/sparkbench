<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pulssensoren** er en liten rund skive med en grønn LED og en lyssensor ved siden av hverandre. Trykk en fingertupp mot den, så skinner det grønne lyset inn i huden; for hvert hjerteslag svulmer blodet i fingeren litt og suger opp mer lys, så mindre kommer tilbake til sensoren.

Signalledningen (S) gir en analog spenning som ligger på halvparten av forsyningen når ingenting er på den, og stiger og synker med omtrent en tredjedel av forsyningen når en finger er der: en rask stigning ved hvert slag, et langsommere fall og en liten kul (det dikrote hakket) når hjerteklaffen lukker seg. Den kobles med tre ledninger: S, + (3 til 5 V) og −. Les S med analogRead omtrent 50 ganger i sekundet, og tell toppene for å regne ut slag per minutt.

Den passer til pulsmålere og treningsprosjekter. Den er bare for læring, ikke for medisinsk bruk.
