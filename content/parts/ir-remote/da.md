<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **IR-fjernbetjening** er en lille håndholdt fjernbetjening med 21 taster. En knapcelle indeni giver den strøm, og en infrarød LED i spidsen sender lyset. Den ligger på Værkbænken ved siden af fumlebrættet, uden noget at koble.

Hold en tast nede under en kørsel, og fjernbetjeningen sender den tasts **IR-besked** i NEC-koden. Beskeden bærer fjernbetjeningens indstilling **Adresse** (0, medmindre du ændrer den) og tastens kommando. Bliver du ved med at holde, sender den en kort gentagelseskode hver 108 ms, indtil du slipper. Hver IR-modtager, der ikke er tildækket, hører den.

Du kan klikke eller trykke på tasterne eller bruge tastaturet, mens fjernbetjeningen er valgt. Cifrene er 0 til 9, og de andre taster har bogstaver: Hold musen over en tast for at se dens genvej.

Hver tast sender sit eget kommandonummer, ligesom en almindelig kit-fjernbetjening. Power er 0x45, Mode 0x46 og Mute 0x47. Lydstyrke ned er 0x44, Op 0x40 og Lydstyrke op 0x43. Venstre er 0x07, OK 0x15 og Højre 0x09. Ned er 0x19 og Tilbage 0x0D. Cifrene er 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 og 9 = 0x4A.

Brug den til at vælge farver på en lampe, styre en robot eller bevæge dig rundt i en menu på en skærm.
