<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**NEO-6M GPS-modulen** regner ut hvor den er fra signalene til satellitter over seg. Én gang i sekundet sender den det den vet som tekstlinjer kalt NMEA-setninger over seriell på 9600 baud: klokkeslettet, datoen, breddegrad og lengdegrad, og hvor mange satellitter den ser. Hver setning begynner med `$` og slutter med en sjekksum, for eksempel `$GPRMC,093000.00,A,5130.04200,N,…`.

Den sitter på et lite kort med en firkantet, lysebrun patch-antenne, som må vende mot himmelen. Koble TX-en til kortets RX (og RX-en til kortets TX hvis du vil sende den innstillinger), og koble jordene sammen. Et bibliotek som TinyGPS++ i C eller micropyGPS i Python leser setningene for deg.

I simulatoren velger du hvor den er med Stimuli-ene **Breddegrad** og **Lengdegrad**, og hvor mange satellitter den ser. Til **Satellittposisjon** er på (og den ser minst tre), sender den klokkeslettet, men ingen posisjon, slik en ekte gjør innendørs.

Den passer til sporere, kart, fartsmålere og klokker som stiller seg selv etter satellittene.
