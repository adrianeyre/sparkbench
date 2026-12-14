<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **UV-sensor** måler ultrafiolett lys, den delen av sollyset som gir solbrenthet. Denne er et lite kort med VEML6070-brikken, som teller UV-lyset som faller på det lille vinduet og gir tellingen som et tall. En høyere telling betyr en høyere UV-indeks.

Pinnene er VIN, GND, SCL, SDA og ACK. Den snakker over I2C, med adressene 0x38 og 0x39. Dette kortet har ingen pull-up-motstander, så SDA og SCL trenger hver sin motstand til forsyningen (4,7 kΩ er vanlig). Integrasjonstiden, som stilles inn med en kommando fra kortet, er hvor lenge brikken teller for hver måling: en lengre tid gir større, mer følsomme målinger, men de kommer saktere. ACK er en varselutgang du kan la være ukoblet.

Den brukes i værstasjoner og bærbare UV-målere, for å varsle når det er på tide å finne litt skygge.
