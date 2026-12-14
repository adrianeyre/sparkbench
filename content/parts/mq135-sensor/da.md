<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MQ-135**-modulet har en gassensor, der lugter **ammoniak, benzen, røg og kuldioxid (CO2)**. Inde under gitterhætten opvarmes en tindioxid-perle til nogle hundrede grader; jo mere af gassen der er i luften, jo lavere bliver dens modstand. Den registrerer fra omkring 10 til 1000 ppm ammoniak, og frisk luft læses som omkring 400 ppm CO2.

Modulet har fire pins: **VCC** (5 V), **GND**, **AO** og **DO**. **AO** er spændingen over en belastningsmodstand i serie med sensoren, så den stiger, når gassen stiger: Læs den med `analogRead`. **DO** går lav, når AO passerer det niveau, den blå knap er indstillet til, til en enkel alarm uden program.

Varmelegemet trækker omkring 150 mA, for meget til et korts 3,3 V-pin, og skal bruge omkring 20 s til at varme op: Indtil da læser AO højt. MQ135-biblioteket omsætter målingen til et CO2-estimat: Frisk luft udendørs er omkring 400 ppm, og over omkring 1000 ppm føles et rum indelukket. Brug den til at se, hvornår et rum skal have frisk luft.
