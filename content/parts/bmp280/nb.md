<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BMP280** måler lufttrykk og temperatur. Lufttrykk er vekten av luften over deg: omtrent 1013 hPa ved havnivå, og mindre jo høyere du kommer. Så et kort som kjenner trykket kan regne ut høyden sin, omtrent 1 m for hver 0,12 hPa. Trykket faller også før dårlig vær, og derfor varsler barometre regn.

Den sitter på et lite lilla kort med seks pinner: VCC, GND, SCL, SDA, CSB og SDO. Det er ingen regulator, så den går bare på 3,3 V: 5 V på VCC skader den. Med CSB urørt snakker den I2C, på adresse 0x76, eller 0x77 hvis du binder SDO høy. Trekk CSB lav, så bytter den til SPI til du slår den av: SCL blir klokken, SDA datainn og SDO datautgang.

Brikken har egne kalibreringstall. Et bibliotek leser dem én gang og bruker dem til å gjøre hver rå måling om til grader og pascal.
