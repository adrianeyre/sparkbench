<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC4067** er en analog multiplekser med seksten kanaler, her på et lille breakout-print. Fire adresselinjer, S0 til S3, vælger én af kanalerne C0 til C15 og forbinder den til SIG, i begge retninger. Én analog pin kan så læse seksten knapper, skydere eller sensorer, én ad gangen.

Printet har de seksten kanalpins langs den ene kant og SIG, S3, S2, S1, S0, EN, VCC og GND langs den anden. Det kører på 2 til 6 V. EN skal være lav, for at en kanal er tændt. Hver kontakt er omkring 70 Ω, når den er tændt ved 5 V.

For at læse kanal 5 skal du sætte S0 høj, S1 lav, S2 høj og S3 lav (5 binært) og derefter læse SIG.
