<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **UV-sensor** mäter ultraviolett ljus, den del av solljuset som orsakar solbränna. Den här är ett litet kort med chipet VEML6070, som räknar UV-ljuset som faller på dess lilla fönster och ger räkningen som ett tal. En högre räkning betyder ett högre UV-index.

Dess stift är VIN, GND, SCL, SDA och ACK. Den pratar via I2C, med adresserna 0x38 och 0x39. Det här kortet har inga pull-up-motstånd, så SDA och SCL behöver vardera ett motstånd till matningen (4,7 kΩ är vanligt). Integrationstiden, som ställs in med ett kommando från kortet, är hur länge chipet räknar för varje avläsning: en längre tid ger större, känsligare avläsningar, men de kommer långsammare. ACK är en larmutgång som du kan lämna oansluten.

Den används i väderstationer och bärbara UV-mätare, för att varna när det är dags att leta efter lite skugga.
