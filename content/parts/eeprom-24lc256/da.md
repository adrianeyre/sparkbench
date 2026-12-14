<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**24LC256** er en EEPROM: Den gemmer 32 KB data, 32.768 bytes, også uden strøm. Et kort skriver og læser den over I2C med en to bytes adresse for hver byte.

Den skriver i sider på 64 bytes. En skrivning, der løber forbi enden af en side, ombrydes til starten af den samme side. Efter hver skrivning er chippen optaget i op til 5 ms og svarer ikke på bussen, så programmet må vente eller spørge igen.

**A0**, **A1** og **A2** vælger dens adresse fra 0x50 til 0x57. Mens **WP** er HØJ, ignorerer den skrivninger. Den kører på 2,5 V til 5,5 V, og hver byte kan skrives omkring en million gange.

Den bruges til at gemme indstillinger, highscores og loggede målinger gennem et strømsvigt.
