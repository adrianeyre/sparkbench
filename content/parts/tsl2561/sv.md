<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TSL2561** är en ljussensor som mäter i lux, enheten för hur starkt ljus ser ut för människor. Inuti finns två fotodioder: den ena ser synligt och infrarött ljus, den andra bara infrarött. Tar man den ena minus den andra blir ljuset som ögat ser kvar, så den läser rätt i solljus, glödlampor och lysdioder.

Det lilla kortet har sex stift: VCC, GND, SCL, SDA, ADDR och INT. Det har ingen spänningsregulator, så det behöver **3,3 V**: 5 V skadar det. ADDR väljer dess I2C-adress: kopplad till GND är den 0x29, öppen är den 0x39 och kopplad till VCC är den 0x49, så upp till tre kan dela en buss. INT går låg när ljuset lämnar ett fönster som kortet ställer in.

Den passar för ljusmätare, lampor som tänds i skymningen och skärmar som dämpas i mörker.
