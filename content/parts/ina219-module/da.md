<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA219** måler strøm og spænding og sender begge til et board over I2C. Strømmen løber ind ved **VIN+**, gennem en 0,1 Ω shuntmodstand og ud ved **VIN−**. Chippen måler den lille spænding over shunten og regner strømmen ud af den.

Den måler også spændingen ved VIN−, så den også kan regne effekten ud. Den læser op til 3,2 A og 26 V. Loddebroer sætter dens adresse til 0x40, 0x41, 0x44 eller 0x45.

Den bruges til at se, hvad en motor, en LED-strip eller et solpanel trækker, og i batterimonitorer.
