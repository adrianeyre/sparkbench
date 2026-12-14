<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA219** mäter ström och spänning och skickar båda till ett kort via I2C. Strömmen flyter in vid **VIN+**, genom ett shuntmotstånd på 0,1 Ω, och ut vid **VIN−**. Chipet mäter den lilla spänningen över shunten och räknar ut strömmen från den.

Den mäter också spänningen vid VIN−, så den kan räkna ut effekten också. Den läser upp till 3,2 A och 26 V. Lödbryggor ställer in dess adress till 0x40, 0x41, 0x44 eller 0x45.

Den används för att se vad en motor, en LED-slinga eller en solpanel drar, och i batterimätare.
