<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**APDS-9960** är tre sensorer i ett litet paket. Den känner hur nära något är (ett närhetstal från 0, långt bort, till 255, mycket nära), läser rött, grönt, blått och klart ljus, och ser en hand svepa upp, ner, vänster eller höger. Den pratar med ett kort via I2C på adress 0x39.

Den sitter på ett litet lila kort med ett mörkt avlångt paket som har två fönster: ett för en infraröd LED och ett för sensorerna. Dess INT-pinne går låg när något händer, som en gest eller en hand som kommer nära. Den går bara på 3,3 V: 5 V på VCC skadar den.

Den passar för beröringsfria brytare, lampor du vinkar åt och telefoner som stänger av skärmen när de hålls mot örat.
