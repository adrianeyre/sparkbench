<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TSL2561** er en lyssensor, der måler i lux, enheden for, hvor kraftigt lys ser ud for mennesker. Indeni er der to fotodioder: den ene ser synligt og infrarødt lys, den anden kun infrarødt. Trækker man den ene fra den anden, er der det lys tilbage, som øjet ser, så den måler rigtigt under både sollys, pærer og LED'er.

Det lille print har seks ben: VCC, GND, SCL, SDA, ADDR og INT. Det har ingen regulator, så det skal have **3,3 V**: 5 V ødelægger det. ADDR vælger dets I2C-adresse: forbundet til GND er den 0x29, åben er den 0x39, og forbundet til VCC er den 0x49, så op til tre kan dele én bus. INT går lav, når lyset forlader et vindue, som boardet sætter.

Den passer til lysmålere, lamper, der tænder i skumringen, og skærme, der dæmpes i mørke.
