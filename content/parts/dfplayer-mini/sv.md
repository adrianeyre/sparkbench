<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DFPlayer Mini** är en liten MP3-spelare. Den spelar numrerade spår från ett microSD-kort och har en 3 W-förstärkare inbyggd, så en liten högtalare kopplas direkt över SPK_1 och SPK_2. Ett kort styr den över seriell med 9600 baud, med 10 byte långa kommandon som "spela spår 3" eller "volym 20". Spelaren svarar, till exempel när ett spår tar slut. BUSY är LOW medan ett spår spelas.

Här innehåller kortet appens melodier som spår 1, 2, 3 och så vidare, och de spelas som fyrkantvågsnoter genom högtalaren. Avmarkera **microSD-kort isatt** i dess Inställningar för att se vad ett Program gör när kortet saknas. IO_1 och IO_2 hoppar till föregående och nästa spår när du kort kopplar dem till GND.

Den går på 3,2 V till 5 V. Med ett 5 V-kort sätter du ett 1 kΩ-motstånd i ledningen från kortets TX till spelarens RX. Utan det kan spelaren plocka upp brus från kortet, som du hör som väsande.
