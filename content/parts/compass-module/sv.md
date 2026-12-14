<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Den här **QMC5883L-kompassen** är en treaxlig magnetometer. Den mäter jordens magnetfält, och av de två vågräta komponenterna kan ett kort räkna ut åt vilket håll modulen pekar: dess kurs, från 0° (norr) runt via 90° (öster).

Den sitter på ett litet kort med en fempolig stiftlist: VCC, GND, SCL, SDA och DRDY. Den svarar på I2C-adress 0x0D, har egen regulator och egna pull-up-motstånd så den går på 3,3 V eller 5 V, och DRDY går hög medan en ny avläsning är klar. Äldre kort har HMC5883L, som svarar på 0x1E med en annan registerkarta; de flesta moduler som säljs i dag har QMC5883L.

Håll den vågrätt med X-pilen riktad åt det håll du vill veta kursen för. Motorer, magneter och stål i närheten stör den. Den passar för robotars kurs, digitala kompasser och för att hitta norr.
