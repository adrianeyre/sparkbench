<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **IR-mottaker** fanger opp det usynlige infrarøde (IR) lyset fra en fjernkontroll. Den lytter bare etter lys som blinker 38 000 ganger i sekundet (38 kHz), så sollys og lamper lurer den ikke. Den tar bort blinkingen og gir deg bare mønsteret av støt.

Den er en liten svart kuppel på tre ben. Med kuppelen mot deg er bena OUT, GND og VCC, i den rekkefølgen. Den går på 2,7 V til 5,5 V. OUT ligger HØY og går LAV så lenge hvert støt varer, så den er **aktiv lav**.

En fjernkontroll sender en **IR-melding** i NEC-kode. Den starter med et støt på 9 ms og en pause på 4,5 ms. Så kommer 32 bit: adressen, adressen snudd, kommandoen og kommandoen snudd. Korte pauser mellom støtene betyr 0 og lange pauser betyr 1. Mens en tast holdes inne, sender fjernkontrollen en kort repetisjonskode i stedet.

På benken hører hver IR-mottaker som ikke er tildekket, hver IR-melding, så du trenger ikke å sikte på noe. Huk av innstillingen **Tildekket** for å legge en hånd over den: da hører den ingenting.

Bruk den til å styre lamper, roboter og menyer med en fjernkontroll, eller til å la ett kort sende meldinger til et annet med en infrarød LED.
