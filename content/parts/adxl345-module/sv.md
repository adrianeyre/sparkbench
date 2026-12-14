<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL345** är en treaxlig accelerometer. Den känner åt vilket håll tyngdkraften drar, så att ett kort kan se hur mycket det lutar, och den kan själv upptäcka ett hårt slag eller ett dubbelslag och aktivera ett avbrottsstift.

Den sitter på ett litet kort med en åttapolig stiftlist: GND, VCC, CS, INT1, INT2, SDO, SDA och SCL. Med CS hög (modulen drar upp den) pratar den I2C: SDO låg eller öppen svarar på adress 0x53, SDO hög på 0x1D. Dra CS låg så pratar den SPI i stället, med SDA som data in, SDO som data ut och SCL som klocka.

Området är ±2 g, ±4 g, ±8 g eller ±16 g, och i fullupplösningsläge är varje steg ungefär 4 mg. Den passar för lutningslarm, knackstyrning, vattenpass och fallsensorer.
