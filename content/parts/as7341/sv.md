<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AS7341** är en spektral färgsensor. I stället för bara rött, grönt och blått delar den upp ljuset i åtta smala färgband, från violett (415 nm) till djupt rött (680 nm), och mäter också klart ljus och nära infrarött: elva kanaler totalt. Den läser färgen på det som är framför den.

Kortet har sju stift: VIN, 3Vo, GND, SCL, SDA, INT och GPIO. Dess spänningsregulator gör att det kan gå på 3,3 V eller 5 V, och det svarar på I2C-adress 0x39. Chipet har sex omvandlare, så ett kort läser F1 till F4 först och sedan F5 till F8, och växlar mellan dem inne i chipet.

Den passar för att matcha färger, kontrollera växtlampor och bygga enkla spektrometrar.
