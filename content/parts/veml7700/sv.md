<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VEML7700** är en ljussensor som mäter i lux, från det svaga ljuset i ett mörkt rum (ungefär 0,004 lx per steg) till starkt solsken (ungefär 120 000 lx). Dess fotodiod har ett filter som efterliknar det mänskliga ögat, och en andra vit kanal ser allt synligt ljus.

Kortet har fem stift: VIN, 3Vo, GND, SCL och SDA. Dess spänningsregulator gör att det kan gå på 3,3 V eller 5 V, och 3Vo är regulatorns utgång. Den svarar alltid på I2C-adress 0x10. Ett kort väljer en förstärkning och en integrationstid: längre tid och högre förstärkning ser svagare ljus.

Den passar för ljusmätare, växtlampor och skärmar som följer hur ljust det är i ett rum.
