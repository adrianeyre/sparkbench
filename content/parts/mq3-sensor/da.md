<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MQ-3**-modulet har en gassensor, der lugter **alkoholdamp**. Inde under gitterhætten opvarmes en tindioxid-perle til nogle hundrede grader; jo mere af gassen der er i luften, jo lavere bliver dens modstand. Den registrerer fra omkring 0,05 til 10 mg/L alkohol i luften.

Modulet har fire pins: **VCC** (5 V), **GND**, **AO** og **DO**. **AO** er spændingen over en belastningsmodstand i serie med sensoren, så den stiger, når gassen stiger: Læs den med `analogRead`. **DO** går lav, når AO passerer det niveau, den blå knap er indstillet til, til en enkel alarm uden program.

Varmelegemet trækker omkring 150 mA, for meget til et korts 3,3 V-pin, og skal bruge omkring 10 s til at varme op: Indtil da læser AO højt. Alkoholmålere til udåndingsluft bruger den samme sensor, kalibreret mod kendte prøver. Brug den til alkoholmåler-projekter og til at registrere spildt sprut.
