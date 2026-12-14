<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **APA102-ledstrip** is een rij gekleurde leds, elk met een eigen piepklein chipje. Anders dan een strip zoals de WS2812B heeft hij twee ingangsdraden: **CI**, een klok, en **DI**, de data. Dat maakt het SPI: elk bit wordt gelezen als de klok tikt, dus de timing hoeft niet precies te zijn en de leds kunnen heel snel worden bijgewerkt.

Een frame begint met 32 nulbits. Daarna krijgt elke led 32 bits: een helderheid van 0 tot 31, en dan blauw, groen en rood. De eerste led houdt het eerste frame en geeft de rest door.

Lange strips trekken veel stroom, dus geef ze een eigen voeding van 5 V en verbind de aarde daarvan met die van het board.

Hij wordt gebruikt voor snelle lichteffecten en persistence-of-vision-schermen.
