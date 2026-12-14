<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BH1750** är en ljusmätare på ett chip. Den mäter hur starkt ljuset är i lux, från 1 lux i ett mörkt rum upp till 65535 lux i stark sol, och skickar talet till ett kort via I2C. I högupplöst läge läser den i steg om 1 lux (eller 0,5 lux i det finare läget); det snabbare lågupplösta läget läser i steg om 4 lux.

Den sitter på ett litet blått kort med en femstifts kontaktlist: VCC, GND, SCL, SDA och ADDR. Den lilla svarta sensorn sitter nära den bortre kanten. Lämna ADDR öppen eller låg så svarar den på adress 0x23; koppla ADDR högt så svarar den på 0x5C, så att två kan dela en buss.

Den passar för automatiska lampor, skärmar som dämpas i mörker och växt- eller väderloggar som behöver riktiga lux, inte bara "ljus" eller "mörkt".
