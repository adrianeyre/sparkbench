<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VEML7700** er en lyssensor, der måler i lux, fra det svage lys i et mørkt rum (ca. 0,004 lx pr. tælling) til skarpt solskin (ca. 120 000 lx). Dens fotodiode har et filter, der passer til det menneskelige øje, og en anden, hvid kanal ser alt synligt lys.

Printet har fem ben: VIN, 3Vo, GND, SCL og SDA. Dets regulator lader det køre på 3,3 V eller 5 V, og 3Vo er regulatorens udgang. Den svarer altid på I2C-adresse 0x10. Et board vælger en forstærkning og en integrationstid: en længere tid og højere forstærkning ser svagere lys.

Den passer til lysmålere, plantelys og skærme, der følger lysstyrken i et rum.
