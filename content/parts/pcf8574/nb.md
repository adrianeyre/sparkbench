<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PCF8574** gir et kort åtte pinner til, **P0** til **P7**, over I2C. Kortet skriver én byte for å sette alle åtte samtidig og leser én byte for å se dem alle.

En pinne satt til 0 trekker hardt mot jord, så den kan ta imot strømmen til en LED koblet fra forsyningen. En pinne satt til 1 er bare en svak pull-up, så en knapp til jord kan trekke den lav, og kortet leser den som en inngang. Derfor starter hver pinne på 1, og derfor lyser LED-er på den når pinnen er 0.

**A0**, **A1** og **A2** setter adressen fra 0x20 til 0x27, så åtte kan dele en buss. **INT** går lav når en inngang endrer seg, til kortet leser pinnene. Den går på 2,5 V til 6 V.

Det er brikken på ryggkortet bak de fleste tegn-LCD-er, og brukes til ekstra knapper, LED-er og tastaturer.
