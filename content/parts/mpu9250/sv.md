<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU9250** är en niaxlig rörelsesensor: en treaxlig accelerometer (lutning och skakningar), ett treaxligt gyroskop (hur snabbt den vrider sig) och en treaxlig kompass (en AK8963 i samma kapsel), allt i ett chip.

GY-9250-kortet har tio stift: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS och FSYNC. Dess spänningsregulator gör att det kan gå på 3 V till 5 V. Den svarar på I2C-adress 0x68, eller 0x69 med AD0 hög. Kompassen svarar på 0x0C när kortet slår på chipets förbikoppling, som biblioteken gör. NCS är uppdragen hög för I2C.

Den passar för drönare, balanserande robotar och kompasser som fungerar även när de lutar. På en robot i Arenan känner den robotens verkliga lutning, vridning och riktning.
