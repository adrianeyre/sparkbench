<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pulssensoren** er en lille rund skive med en grøn LED og en lyssensor side om side. Tryk en fingerspids mod den, så lyser det grønne lys ind i huden; ved hvert hjerteslag svulmer blodet i fingeren lidt op og opsuger mere lys, så mindre kommer tilbage til sensoren.

Dens signalledning (S) giver en analog spænding, der ligger ved halvdelen af forsyningen, når intet er på den, og stiger og falder med ca. en tredjedel af forsyningen, når en finger er der: en hurtig stigning ved hvert slag, et langsommere fald og en lille bule (det dikrote hak), når hjerteklappen lukker. Den forbindes med tre ledninger: S, + (3 til 5 V) og −. Læs S med analogRead ca. 50 gange i sekundet, og tæl toppene for at regne slag i minuttet ud.

Den passer til pulsmålere og fitnessprojekter. Den er kun til at lære med, ikke til medicinsk brug.
