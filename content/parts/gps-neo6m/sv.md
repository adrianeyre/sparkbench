<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GPS-modulen NEO-6M** räknar ut var den är från signaler från satelliter ovanför. En gång i sekunden skickar den det den vet som textrader kallade NMEA-meningar över seriell på 9600 baud: tiden, datumet, latituden och longituden, och hur många satelliter den ser. Varje mening börjar med `$` och slutar med en kontrollsumma, till exempel `$GPRMC,093000.00,A,5130.04200,N,…`.

Den sitter på ett litet kort med en fyrkantig beige patchantenn, som måste vara vänd mot himlen. Koppla dess TX till kortets RX (och dess RX till kortets TX om du vill skicka inställningar till den) och förena jordarna. Ett bibliotek som TinyGPS++ i C eller micropyGPS i Python läser meningarna åt dig.

I simulatorn väljer du var den är med Stimuli **Latitud** och **Longitud**, och hur många satelliter den ser. Tills **Satellitposition** är på (och den ser minst tre) skickar den tiden men ingen position, som en riktig gör inomhus.

Den passar för spårare, kartor, hastighetsmätare och klockor som ställer sig själva efter satelliterna.
