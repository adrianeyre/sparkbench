<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC4067** är en analog multiplexer med sexton kanaler, här på ett litet kopplingskort. Fyra adresslinjer, S0 till S3, väljer en av kanalerna C0 till C15 och kopplar den till SIG, i båda riktningarna. Ett enda analogt stift kan då läsa sexton rattar, skjutreglage eller sensorer, en i taget.

Kortet har de sexton kanalstiften längs ena kanten och SIG, S3, S2, S1, S0, EN, VCC och GND längs den andra. Det går på 2 till 6 V. EN måste vara låg för att någon kanal ska vara på. Varje brytare är cirka 70 Ω när den är på vid 5 V.

För att läsa kanal 5 sätter du S0 hög, S1 låg, S2 hög och S3 låg (5 binärt) och läser sedan SIG.
