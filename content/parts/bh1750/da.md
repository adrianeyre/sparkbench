<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BH1750** er en lysmåler på en chip. Den måler, hvor kraftigt lyset er, i lux, fra 1 lux i et mørkt rum op til 65535 lux i skarp sol, og sender tallet til et board over I2C. I højopløsningstilstand aflæser den i trin på 1 lux (eller 0,5 lux i den finere tilstand); den hurtigere lavopløsningstilstand aflæser i trin på 4 lux.

Den sidder på et lille blåt print med en femstiftet liste: VCC, GND, SCL, SDA og ADDR. Den lille sorte sensor sidder nær den fjerne kant. Lad ADDR være åben eller lav, så svarer den på adresse 0x23; bind ADDR høj, så svarer den på 0x5C, så to kan dele én bus.

Den passer til automatiske lamper, skærme, der dæmpes i mørke, og plante- eller vejrloggere, der har brug for rigtige lux, ikke bare "lys" eller "mørke".
