<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **IR-fjernkontroll** er en liten håndholdt fjernkontroll med 21 taster. Et knappcellebatteri inni gir den strøm, og en infrarød LED i tuppen sender lyset. Den ligger på benken ved siden av koblingsbrettet, uten noe å koble.

Hold inne en tast under en kjøring, så sender fjernkontrollen **IR-meldingen** til den tasten i NEC-kode. Meldingen har med innstillingen **Adresse** for fjernkontrollen (0 med mindre du endrer den) og kommandoen til tasten. Fortsett å holde, så sender den en kort repetisjonskode hvert 108. ms, helt til du slipper. Hver IR-mottaker som ikke er tildekket, hører den.

Du kan klikke eller trykke på tastene, eller bruke tastaturet mens fjernkontrollen er valgt. Sifrene er 0 til 9, og de andre tastene har bokstaver: hold musen over en tast for å se snarveien.

Hver tast sender sitt eget kommandonummer, det samme som en vanlig fjernkontroll i et sett. Power er 0x45, Mode 0x46 og Mute 0x47. Volum ned er 0x44, Opp 0x40 og Volum opp 0x43. Venstre er 0x07, OK 0x15 og Høyre 0x09. Ned er 0x19 og Tilbake 0x0D. Sifrene er 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 og 9 = 0x4A.

Bruk den til å velge farger på en lampe, styre en robot eller bla gjennom en meny på en skjerm.
