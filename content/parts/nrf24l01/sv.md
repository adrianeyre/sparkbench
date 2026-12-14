<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**nRF24L01** är en liten 2,4 GHz-radio. Den skickar korta meddelanden, upp till 32 byte vardera, till andra nRF24L01-moduler över ett rum. Ett kort ställer in den och ger den meddelanden över SPI (CE, CSN, SCK, MOSI och MISO). Dess IRQ-stift går LOW när ett meddelande kommer eller en sändning är klar.

Två radior hör varandra bara när de är överens om allt: samma kanal (0 till 125), samma datahastighet (250 kbps, 1 Mbps eller 2 Mbps), samma nyttolaststorlek och en fembytesadress som sändaren skriver till och som mottagaren har en läsningskanal (reading pipe) öppen på. Mottagaren måste lyssna. När ett meddelande tar sig fram skickar mottagaren tillbaka en kvittens, så sändaren vet att det kom fram.

Den går bara på 3,3 V: 5 V skadar den, fast dess signalstift tar emot nivåerna från ett 5 V-kort. Att sända drar korta strömpulser, så sätt en 10 µF-kondensator över VCC och GND precis vid modulen. Utan den startar radion om eller tappar meddelanden. Dess 2×4-stiftlist passar inte i ett kopplingsdäck, så den ligger på Arbetsbänken och du kopplar till dess stift.
