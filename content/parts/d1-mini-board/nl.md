<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **D1 mini-achtig board** is een klein ESP8266-wifiboard, ongeveer zo groot als een postzegel. De wifichip en zijn flashgeheugen zitten onder een metalen kapje op het board. Het werkt op 3,3 V, met pinnen D0 tot D8, één analoge ingang (A0), en pinnen voor 5 V en 3,3 V voor de rest van je schakeling.

Zijn blauwe led zit op D4 en brandt als die pin LOW is. Je programmeert het in C of MicroPython. Om een batterij te sparen kan het in diepe slaap gaan, maar het wordt alleen weer wakker als je D0 met RST verbindt: als de slaap voorbij is, geeft D0 een LOW-puls en reset het board.

Gebruik het voor wifisensoren die wakker worden, een meting versturen en weer gaan slapen. In Sparkbench is het netwerk nep, binnen je browser.
