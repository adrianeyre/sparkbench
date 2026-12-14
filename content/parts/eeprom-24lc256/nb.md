<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**24LC256** er en EEPROM: den lagrer 32 KB data, 32 768 byte, selv uten strøm. Et kort skriver og leser den over I2C, med en to-byte adresse for hver byte.

Den skriver i sider på 64 byte. En skriving som går forbi slutten av en side, starter igjen fra begynnelsen av samme side. Etter hver skriving er brikken opptatt i opptil 5 ms og svarer ikke på bussen, så programmet må vente eller spørre på nytt.

**A0**, **A1** og **A2** setter adressen fra 0x50 til 0x57. Mens **WP** er HIGH, ignorerer den skriving. Den går på 2,5 V til 5,5 V, og hver byte kan skrives omtrent en million ganger.

Den brukes til å ta vare på innstillinger, rekorder og loggede målinger gjennom et strømbrudd.
