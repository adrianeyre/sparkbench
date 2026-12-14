<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MQ-7**-modulet har en gassensor, der lugter **kulilte (CO)**. Inde under gitterhætten opvarmes en tindioxid-perle til nogle hundrede grader; jo mere af gassen der er i luften, jo lavere bliver dens modstand. Den registrerer fra omkring 20 til 2000 ppm.

Modulet har fire pins: **VCC** (5 V), **GND**, **AO** og **DO**. **AO** er spændingen over en belastningsmodstand i serie med sensoren, så den stiger, når gassen stiger: Læs den med `analogRead`. **DO** går lav, når AO passerer det niveau, den blå knap er indstillet til, til en enkel alarm uden program.

Varmelegemet trækker omkring 150 mA, for meget til et korts 3,3 V-pin, og skal bruge omkring 30 s til at varme op: Indtil da læser AO højt. Den rigtige MQ-7 er tænkt til at skifte sit varmelegeme mellem 5 V og 1,4 V; denne holder det tændt, som de fleste hobbymoduler bruges. Brug den til en kulilte-advarsel ved en kedel eller en varmeovn, aldrig som den eneste alarm i et hjem.
