<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **geigertæller** tæller ioniserende stråling. Dens lange glasrør, et Geiger–Müller-rør, er fyldt med gas ved 400 V: hver partikel, der passerer igennem, laver en lillebitte lavine af strøm, som printet gør til et klik i sin summer, et blink i sin LED og en puls på sin udgang.

Dens trestiftede liste har GND, 5V og VIN. Trods navnet er VIN udgangen: Den er trukket op og går lav i ca. 100 µs for hver tælling. Forbind den til et ben på et board, og tæl de faldende flanker med et interrupt. Tællingerne kommer tilfældigt: ca. 151,5 i minuttet for hver µSv/h, så baggrundsstråling (ca. 0,1 µSv/h) giver omkring 15 i minuttet.

Indstil **Strålingsniveau** i µSv/h under en kørsel.
