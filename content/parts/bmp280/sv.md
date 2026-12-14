<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BMP280** mäter lufttryck och temperatur. Lufttryck är vikten av luften ovanför dig: cirka 1013 hPa vid havsytan, och mindre ju högre du kommer. Ett kort som känner till trycket kan alltså räkna ut sin höjd, ungefär 1 m för varje 0,12 hPa. Trycket sjunker också före dåligt väder, och det är därför barometrar förutspår regn.

Den sitter på ett litet lila kort med sex stift: VCC, GND, SCL, SDA, CSB och SDO. Det finns ingen regulator, så den går bara på 3,3 V: 5 V på VCC skadar den. Om du låter CSB vara pratar den I2C, på adress 0x76, eller 0x77 om du drar SDO högt. Dra CSB lågt så byter den till SPI tills du stänger av den: SCL blir klocka, SDA data in och SDO data ut.

Chippet har egna kalibreringstal. Ett bibliotek läser dem en gång och använder dem för att göra om varje rå avläsning till grader och pascal.
