<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **horlogekristal** is een piepklein kwartskristal in een dun metalen buisje. Het trilt 32.768 keer per seconde. Dat getal is 2 die 15 keer met zichzelf is vermenigvuldigd, dus een teller die het 15 keer halveert, tikt precies één keer per seconde.

Daarom gebruiken klokken en horloges het. Het is te traag voor de hoofdkristaloscillator van een microcontroller, die 0,4 MHz of meer nodig heeft.

Met een NIET-poort, een terugkoppelweerstand en twee kleine condensatoren maakt het een **Pierce-oscillator**: de uitgang van de poort wordt een blokgolf op de frequentie van het kristal.
