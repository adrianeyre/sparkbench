<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PCA9685 servodriveren** laver 16 PWM-udgange ud fra to I2C-ledninger, så én mikrocontroller kan styre mange servoer eller dæmpe mange LED'er.

Du indstiller dens frekvens, 50 Hz til servoer, og derefter hvornår hver udgang tænder og slukker i hver cyklus. Servoerne får strøm fra V+-terminalen af deres egen forsyning, ikke fra mikrocontrolleren.

Den bruges til robotarme, gående robotter og andre projekter med mange servoer.
