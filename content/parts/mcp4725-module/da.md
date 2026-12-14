<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4725** er en digital-til-analog-konverter. Et kort sender den et tal fra 0 til 4095 over I2C, og **OUT** giver en stabil spænding fra 0 V op til forsyningen i 4096 trin. Ved 5 V er hvert trin omkring 1,2 mV.

Den kan også gemme tallet i sin egen EEPROM. Så starter den med den spænding hver gang, den får strøm, før noget kort har talt til den. Det tager omkring 25 ms at gemme.

**A0** vælger mellem to adresser: 0x62, når den er lav (som modulet leverer den), og 0x63, når den er HØJ. Modulet har egne pull-up-modstande på SDA og SCL. Den kører på 2,7 V til 5,5 V.

Den bruges til at lave stabile faste spændinger, langsomme bølgeformer og testsignaler til analoge kredsløb.
