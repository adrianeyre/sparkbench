<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BMP280** måler lufttryk og temperatur. Lufttryk er vægten af luften over dig: omkring 1013 hPa ved havets overflade og mindre, jo højere du kommer. Et kort, der kender trykket, kan derfor regne sin højde ud, cirka 1 m for hver 0,12 hPa. Trykket falder også før dårligt vejr, og det er derfor, barometre varsler regn.

Den sidder på et lille lilla print med seks pins: VCC, GND, SCL, SDA, CSB og SDO. Der er ingen regulator, så den kører kun på 3,3 V: 5 V på VCC ødelægger den. Lader du CSB være, taler den I2C på adresse 0x76, eller 0x77, hvis du binder SDO høj. Træk CSB lav, og den skifter til SPI, indtil du slukker den: SCL bliver clock, SDA dataind og SDO dataud.

Chippen har sine egne kalibreringstal. Et bibliotek læser dem én gang og bruger dem til at omsætte hver rå måling til grader og pascal.
