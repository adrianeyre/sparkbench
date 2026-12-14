<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dette **LCD 1602** har et lille print på bagsiden kaldet en I2C-rygsæk. Rygsækken gør to I2C-ledninger, SDA og SCL, til de 16 ledninger, skærmen har brug for. Så skærmen bruger kun fire ben: strøm, stel, SDA og SCL.

Rygsækken svarer på adresse 0x27 eller 0x3F. Den har en blå knap til kontrasten og en jumper, der skal sidde på, for at baggrundslyset tænder.

Det bruges til tekst, når et board har få ben til overs.
