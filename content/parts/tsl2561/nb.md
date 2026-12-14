<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TSL2561** er en lyssensor som måler i lux, enheten for hvor sterkt lyset ser ut for mennesker. Inni er det to fotodioder: den ene ser synlig og infrarødt lys, den andre bare infrarødt. Trekker du den ene fra den andre, står du igjen med lyset øyet ser, så den måler riktig under sollys, lyspærer og LED-er.

Det lille kortet har seks pinner: VCC, GND, SCL, SDA, ADDR og INT. Det har ingen regulator, så det trenger **3,3 V**: 5 V ødelegger det. ADDR velger I2C-adressen: koblet til GND er den 0x29, åpen er den 0x39, og koblet til VCC er den 0x49, så opptil tre kan dele én buss. INT går lav når lyset går utenfor et område som kortet stiller inn.

Den passer til lysmålere, lamper som slår seg på i skumringen, og skjermer som dimmes i mørket.
