<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU6050** er en seksakset bevegelsessensor: et treakset akselerometer, som kjenner hvilken vei tyngdekraften drar og dermed hvor mye kortet er vippet, og et treakset gyroskop, som måler hvor fort det dreier. Den har også en temperatursensor, og sender alt til et kort over I2C.

Den sitter på et lite blått kort med en åttepinners kontakt: VCC, GND, SCL, SDA, XDA, XCL, AD0 og INT. Kortet har egen 3,3 V-regulator og egne pull-up-motstander, så det går på 3,3 V eller 5 V. La AD0 stå åpen eller lav, så svarer den på adresse 0x68; bind AD0 høy, så svarer den på 0x69, så to kan dele en buss. INT går høy når brikken har nyheter til kortet, som en plutselig bevegelse. XDA og XCL er til en andre sensor du sjelden vil bruke.

Brikken våkner sovende: et biblioteks begin() vekker den. Akselerometeret måler opptil ±2 g som standard, gyroskopet opptil ±250 °/s. Den passer til balanserende roboter, vaterpass, gestestyring og skrittellere.
