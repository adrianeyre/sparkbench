<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AHT20** er en rimelig temperatur- og fuktighetssensor. Den måler temperatur med omtrent ±0,3 °C og fuktighet med omtrent ±2 %, mer enn nok for et rom, et skap eller en blomsterpotte.

Den har fire pinner: VIN, GND, SCL og SDA. Den går på 2,2 V til 5,5 V og svarer alltid på I2C-adresse 0x38, så bare én kan sitte på en buss. Et kort ber den måle, venter omtrent 80 ms mens et opptatt-flagg er satt, og leser så temperatur og fuktighet sammen.

Den erstatter den eldre AHT10, og biblioteker for den ene fungerer vanligvis med den andre.
