<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRF520-modulen** er en MOSFET på et lite kort. Den slår en motor, en lampe eller en LED-stripe av og på.

Koble SIG til en pinne på kortet og GND til GND. Koble forsyningen din til VIN og GND, og lasten til V+ og V−.

IRF520 trenger omtrent 5 V på SIG for å slå seg helt på. Fra et 3,3 V-kort slår den seg knapt på: bare noen få milliampere går, og motoren rikker seg nesten ikke. Til et 3,3 V-kort bruker du heller en MOSFET med logikknivå.

LED-en viser når SIG er på.
