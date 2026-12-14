<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU6050** är en sexaxlig rörelsesensor: en treaxlig accelerometer, som känner åt vilket håll tyngdkraften drar och därmed hur mycket kortet lutar, och ett treaxligt gyroskop, som mäter hur fort det vrids. Den har också en temperatursensor och skickar allt till ett kort över I2C.

Den sitter på ett litet blått kort med en åttapolig stiftlist: VCC, GND, SCL, SDA, XDA, XCL, AD0 och INT. Kortet har egen 3,3 V-regulator och egna pull-up-motstånd, så det går på 3,3 V eller 5 V. Låt AD0 vara öppen eller låg så svarar den på adress 0x68; koppla AD0 högt så svarar den på 0x69, så två kan dela en buss. INT går hög när chippet har nyheter till kortet, till exempel en plötslig rörelse. XDA och XCL är till en andra sensor som du sällan använder.

Chippet vaknar sovande: ett biblioteks begin() väcker det. Accelerometern läser som standard upp till ±2 g och gyroskopet upp till ±250 °/s. Den passar för balanserande robotar, vattenpass, gestkontroller och stegräknare.
