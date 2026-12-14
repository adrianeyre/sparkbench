<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae **addasydd USB-cyfresol** (a elwir yn aml yn addasydd FTDI, ar ôl sglodyn un gwneuthurwr) yn troi USB y cyfrifiadur yn borth cyfresol. Mae'n gadael i chi lanlwytho Rhaglenni i fwrdd heb USB ei hun, fel y bwrdd arddull Pro Mini, a defnyddio'r Monitor Serial ag ef.

Gwifrwch ef ar draws: **TXD** yr addasydd (yr hyn y mae'n ei anfon) i RX y bwrdd, ei **RXD** (yr hyn y mae'n ei dderbyn) i TX y bwrdd, a **GND** i GND. Gall ei VCC bweru'r bwrdd. Mae Gosodiad siwmper yn dewis 5 V neu 3.3 V ar gyfer VCC a'r lefelau signal: parwch â'r bwrdd, oherwydd mae 5 V i mewn i fwrdd 3.3 V yn ei niweidio.

Mae ei bin DTR yn mynd yn LOW pan fydd y cyfrifiadur yn agor y porth, sy'n ailosod y bwrdd yn barod ar gyfer Rhaglen newydd.
