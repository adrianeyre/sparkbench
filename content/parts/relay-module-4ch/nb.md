<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **4-kanals relémodul** har fire reléer, hvert med sin egen inngang. Den lar et kort slå lamper, pumper og andre laster av og på.

Koble VCC til 5 V, GND til GND og IN1 til IN4 til pinner på kortet. Inngangene er aktiv lav: sett en pinne til LOW, så klikker reléet på. Den røde LED-en lyser også.

Hvert relé har tre skrueklemmer. COM er koblet til NC når reléet er av, og til NO når det er på.

Inngangene går gjennom optokoblere. JD-VCC-jumperen kobler forsyningen til reléene til VCC. Ta den av og gi JD-VCC strøm fra sin egen 5 V for å holde reléene adskilt fra kortet.
