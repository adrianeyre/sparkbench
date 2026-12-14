<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX30102** lyser rött och infrarött ljus in i en fingertopp och mäter hur mycket som kommer tillbaka. Varje hjärtslag trycker in lite mer blod i fingret, som suger upp lite mer ljus, så avläsningen sjunker i takt med din puls.

Den pratar med ett kort via I2C på adress 0x57 och lagrar sina avläsningar i en kö på 32 prov. Ett program hittar hjärtslaget i de infraröda avläsningarna och jämför rött med infrarött för att uppskatta SpO₂, hur mycket syre blodet bär.

Den används i pulsoximetrar, pulsmätare och träningsprylar. Ett simulerat finger ersätter aldrig en riktig medicinsk apparat.
