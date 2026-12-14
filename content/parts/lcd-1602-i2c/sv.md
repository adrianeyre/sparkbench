<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Den här **LCD 1602** har ett litet kort på baksidan som kallas en I2C-baksida. Baksidan gör om två I2C-ledningar, SDA och SCL, till de 16 ledningar skärmen behöver. Så skärmen använder bara fyra stift: ström, jord, SDA och SCL.

Baksidan svarar på adress 0x27 eller 0x3F. Den har en blå ratt för kontrasten och en bygel som måste sitta på för att bakgrundsbelysningen ska tändas.

Den används för text när ett kort har få stift över.
