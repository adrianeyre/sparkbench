<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4725** är en digital-till-analog-omvandlare. Ett kort skickar den ett tal från 0 till 4095 över I2C, och **OUT** ger en stadig spänning från 0 V upp till matningsspänningen i 4096 steg. Vid 5 V är varje steg cirka 1,2 mV.

Den kan också spara talet i sitt eget EEPROM. Då startar den med den spänningen varje gång den får ström, innan något kort har pratat med den. Att spara tar cirka 25 ms.

**A0** väljer mellan två adresser: 0x62 när den är låg (som modulen lämnar den) och 0x63 när den är HIGH. Modulen har egna pull-up-motstånd på SDA och SCL. Den går på 2,7 V till 5,5 V.

Den används för att göra stadiga inställda spänningar, långsamma vågformer och testsignaler för analoga kretsar.
