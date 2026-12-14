<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HCT393 binærteller** inneholder to separate 4-bits tellere. Hver teller pulser på klokkeinngangen i binært, fra 0 opp til 15, og starter så på 0 igjen.

Den er en brikke med 14 pinner og et hakk ved enden der pinne 1 sitter. Hver teller har en klokkeinngang, en nullstillingspinne som setter den tilbake til 0 når den tas høy, og fire utganger. Tellingen går opp når klokken faller fra høy til lav. HCT-brikker går på 5 V og godtar TTL-signalnivåer.

Hver utgang går med halv fart av den før, så den er praktisk for å dele ned en klokke.
