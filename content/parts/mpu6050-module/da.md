<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU6050** er en bevægelsessensor med seks akser: et accelerometer med tre akser, som mærker, hvilken vej tyngdekraften trækker og dermed hvor meget kortet hælder, og et gyroskop med tre akser, som måler, hvor hurtigt det drejer. Den har også en temperatursensor og sender det hele til et kort over I2C.

Den sidder på et lille blåt print med en otte-polet stikliste: VCC, GND, SCL, SDA, XDA, XCL, AD0 og INT. Printet har sin egen 3,3 V-regulator og pull-up-modstande, så den kører på 3,3 V eller 5 V. Lad AD0 være åben eller lav, så svarer den på adresse 0x68; bind AD0 høj, så svarer den på 0x69, så to kan dele én bus. INT går høj, når chippen har nyt til kortet, for eksempel en pludselig bevægelse. XDA og XCL er til en anden sensor, som man sjældent bruger.

Chippen vågner sovende: Et biblioteks begin() vækker den. Dens accelerometer måler op til ±2 g som standard, dens gyroskop op til ±250 °/s. Den passer til balancerende robotter, vaterpas, gestusstyring og skridttællere.
