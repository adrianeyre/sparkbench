<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **relæ** er en kontakt, der betjenes af en elektromagnet. Dette har en 12 V-spole: Når der er ca. 12 V over spolen, trækker den en metalarm over, og kontakten skifter.

Det er en lille kasse med to spoleben og tre kontaktben: COM (fælles), NO (normalt åben) og NC (normalt lukket). COM forbindes til NC, når spolen er slukket, og til NO, når den er tændt. Spolen skal bruge mere strøm, end et chipben kan give, så drive den gennem en transistor, med en diode over spolen for at fange spidsen, når den slukker.

Brug det til at lade et 12 V-kredsløb skifte en separat, større belastning.
