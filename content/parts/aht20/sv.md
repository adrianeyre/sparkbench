<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AHT20** är en billig temperatur- och fuktsensor. Den mäter temperaturen med ungefär ±0,3 °C och fuktigheten med ungefär ±2 %, vilket räcker gott för ett rum, ett skåp eller en blomkruka.

Den har fyra stift: VIN, GND, SCL och SDA. Den går på 2,2 V till 5,5 V och svarar alltid på I2C-adress 0x38, så bara en kan sitta på en buss. Ett kort ber den mäta, väntar cirka 80 ms medan en upptagen-flagga är satt och läser sedan temperatur och fuktighet tillsammans.

Den ersätter den äldre AHT10, och bibliotek för den ena fungerar oftast med den andra.
