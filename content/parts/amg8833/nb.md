<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AMG8833** (Grid-EYE) er et varmekamera med 64 piksler: et rutenett på 8 × 8 infrarøde termometre bak en bitte liten linse. Det ser varmen fra mennesker, kjæledyr, krus og radiatorer fra 0 til 80 °C, ti bilder i sekundet, selv i mørket.

Det sitter på et kort med VIN, GND, SCL og SDA, pluss INT (en alarm når en piksel går over et bestemt nivå) og AD0. Med AD0 høy (slik kortet lar den stå) svarer det på I2C-adresse 0x69; koble AD0 til jord for 0x68. Hver piksel leses i kvarte grader; brikkens egen termistor gir kortets temperatur.

Det passer til varmebilder på en liten skjerm, persontellere og å finne varme ting.
