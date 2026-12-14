<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4725** er en digital-til-analog-omformer. Et kort sender den et tall fra 0 til 4095 over I2C, og **OUT** gir en stabil spenning fra 0 V opp til forsyningen i 4096 trinn. Ved 5 V er hvert trinn omtrent 1,2 mV.

Den kan også lagre tallet i sin egen EEPROM. Da starter den med den spenningen hver gang den får strøm, før noe kort har snakket til den. Lagring tar omtrent 25 ms.

**A0** velger mellom to adresser: 0x62 når den er lav (slik modulen lar den stå) og 0x63 når den er HIGH. Modulen har egne pull-up-motstander på SDA og SCL. Den går på 2,7 V til 5,5 V.

Den brukes til å lage stabile faste spenninger, trege bølgeformer og testsignaler for analoge kretser.
