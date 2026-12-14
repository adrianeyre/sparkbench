<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AMG8833** (Grid-EYE) är en värmekamera med 64 pixlar: ett rutnät med 8 × 8 infraröda termometrar bakom en pytteliten lins. Den ser värmen från människor, husdjur, muggar och element från 0 till 80 °C, tio bilder i sekunden, även i mörker.

Den sitter på ett kort med VIN, GND, SCL och SDA, plus INT (ett larm när en pixel passerar en inställd nivå) och AD0. Med AD0 hög (som kortet lämnar den) svarar den på I2C-adress 0x69; koppla AD0 till jord för 0x68. Varje pixel läses i kvarts grader; chipets egen termistor ger kortets temperatur.

Den passar för värmebilder på en liten skärm, personräknare och för att hitta varma saker.
