<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**433 MHz-sändaren** är den sändande halvan av den billigaste radiolänk som finns. Medan dess DATA-Pinne är HÖG sänder den en radiobärvåg på 433 MHz; medan DATA är LÅG är den tyst. Att slå på och av bärvågen så här kallas amplitudskiftnyckling (ASK), eller på-av-nyckling.

Det är ett litet fyrkantigt grönt kort med tre Pinnar: DATA, VCC och GND. VCC tar 3 till 12 V, och fler volt sänder längre. Dess runda metallburk är SAW-resonatorn som låser frekvensen. En 17 cm lång tråd lödd på ANT-plattan (en fjärdedel av våglängden) gör räckvidden mycket längre.

På egen hand slår den bara på och av en bärvåg, så ett kort använder biblioteket RadioHead (`RH_ASK`) för att göra om ett meddelande till en skur av pulser med ett startmönster och en kontrollsumma. En 433 MHz-mottagare på samma frekvens hör den. Samma moduler finns också för 315 MHz; ett 315 MHz-par kan inte höra ett 433 MHz-par. De passar för trådlösa dörrklockor, fjärrstyrda strömbrytare och enkla sensorfyrar.
