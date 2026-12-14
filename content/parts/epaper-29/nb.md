<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **e-paper-skjerm** ser ut som trykket papir. Bitte små svarte og hvite korn flytter seg når skjermen endres, og blir så liggende. Den beholder bildet selv uten strøm.

Denne er på 2,9 tommer, med 296 ganger 128 piksler. Den snakker over SPI. En full oppdatering tar omtrent 2 sekunder, og skjermen blinker svart og hvitt mens den tømmes. En delvis oppdatering går raskere. Mens den jobber, er BUSY-pinnen høy. Vent til BUSY går lav før du sender mer.

Den brukes til skilt og værtavler som sjelden endres.
