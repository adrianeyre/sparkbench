<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **DRV2605** är ett chip som får en liten vibrationsmotor att surra på olika sätt. Den har 123 inbyggda effekter, som klick, surr och långsamma pulser.

Den pratar över I2C på adress 0x5A. Koppla SDA och SCL till kortets I2C-Ben, med pull-up-motstånd.

Välj effekter med nummer, ladda in dem i dess sekvens och skicka GO. Motorn på M+ och M− spelar upp dem.

Använd biblioteket Adafruit_DRV2605 i C, eller adafruit_drv2605 i Python.
