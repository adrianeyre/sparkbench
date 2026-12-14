<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA219** måler strøm og spenning og sender begge til et kort over I2C. Strømmen går inn på **VIN+**, gjennom en 0,1 Ω shuntmotstand, og ut på **VIN−**. Brikken måler den bitte lille spenningen over shunten og regner ut strømmen fra den.

Den måler også spenningen på VIN−, så den kan regne ut effekten også. Den leser opptil 3,2 A og 26 V. Loddebroer stiller adressen til 0x40, 0x41, 0x44 eller 0x45.

Den brukes til å se hva en motor, en LED-strip eller et solcellepanel trekker, og i batterimonitorer.
