<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AMG8833** (Grid-EYE) er et varmekamera med 64 pixels: et 8 × 8-gitter af infrarøde termometre bag en lillebitte linse. Det ser varmen fra mennesker, kæledyr, krus og radiatorer fra 0 til 80 °C, ti billeder i sekundet, selv i mørke.

Det sidder på et print med VIN, GND, SCL og SDA plus INT (en alarm, når en pixel kommer over et bestemt niveau) og AD0. Med AD0 høj (som printet lader den være) svarer det på I2C-adresse 0x69; bind AD0 til stel for 0x68. Hver pixel aflæses i kvarte grader; chippens egen termistor giver printets temperatur.

Det passer til varmebilleder på en lille skærm, persontællere og til at finde varme ting.
