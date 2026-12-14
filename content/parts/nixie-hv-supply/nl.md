<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **hoogspanningsvoeding voor nixiebuizen** is een kleine boost-omzetter. Hij neemt 9 tot 16 V van een gewone voeding en maakt er ongeveer **170 V** gelijkspanning van, die nixiebuizen nodig hebben om te gloeien. Een kleine instelpotmeter zet de uitgang tussen 140 en 200 V.

Sluit VIN en GND aan op je voeding van 12 V, en HV op de anodeweerstand van de buis. De ingang trekt meer stroom dan de uitgang geeft, omdat de omzetter de spanning verhoogt: het vermogen erin is het vermogen eruit, plus een beetje dat als warmte verloren gaat.

Hij kan maar een paar milliampère geven, maar dat is ruim genoeg voor een rij buizen.

**Veiligheid:** 170 V kan een pijnlijke, gevaarlijke schok geven, en zijn condensator blijft nog een tijdje geladen nadat je hem uitzet. Raak in het echt nooit de HV-pin aan terwijl hij aanstaat.

Hij wordt gebruikt om nixiebuizen te voeden.
