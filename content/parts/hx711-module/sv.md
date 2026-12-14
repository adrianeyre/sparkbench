<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HX711** är en förstärkare och omvandlare gjord för lastceller. En lastcells utsignal är liten, ungefär en tusendel av matningen vid full last, så HX711 förstärker den 128 gånger och gör om den till ett 24-bitarstal.

Den pratar med ett kort på två egna ledningar, inte I2C: kortet pulsar **SCK** och läser varje bit på **DT**. Kanal A (A+ och A−) läser med förstärkning 128 eller 64, kanal B (B+ och B−) med 32. Den gör 10 avläsningar i sekunden. **E+** och **E−** matar lastcellens brygga.

Den är hjärtat i köksvågar, bagagevågar och bikupevågar.
