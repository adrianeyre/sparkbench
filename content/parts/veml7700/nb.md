<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VEML7700** er en lyssensor som måler i lux, fra det svake lyset i et mørkt rom (omtrent 0,004 lx per telling) til sterkt solskinn (omtrent 120 000 lx). Fotodioden har et filter som ligner menneskeøyet, og en ekstra hvit kanal ser alt synlig lys.

Kortet har fem pinner: VIN, 3Vo, GND, SCL og SDA. Regulatoren lar det gå på 3,3 V eller 5 V, og 3Vo er utgangen fra den regulatoren. Den svarer alltid på I2C-adresse 0x10. Et kort velger en forsterkning og en integrasjonstid: lengre tid og høyere forsterkning ser svakere lys.

Den passer til lysmålere, plantelys og skjermer som følger lysstyrken i et rom.
