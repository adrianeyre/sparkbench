<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **TSL2561** is een lichtsensor die meet in lux, de eenheid voor hoe helder licht er voor mensen uitziet. Binnenin zitten twee fotodiodes: de ene ziet zichtbaar en infraroodlicht, de andere alleen infrarood. Trek je de ene van de andere af, dan blijft het licht over dat het oog ziet, dus hij meet goed onder zonlicht, gloeilampen en leds.

Het kleine printje heeft zes pinnen: VCC, GND, SCL, SDA, ADDR en INT. Het heeft geen spanningsregelaar, dus het heeft **3,3 V** nodig: 5 V maakt hem kapot. ADDR kiest zijn I2C-adres: aan GND is het 0x29, open is het 0x39, en aan VCC is het 0x49, zodat er tot drie één bus kunnen delen. INT wordt laag als het licht buiten een venster komt dat het board instelt.

Hij past bij lichtmeters, lampen die aangaan in de schemering en schermen die dimmen in het donker.
