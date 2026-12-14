<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **LCD 1602** har et lite kort på baksiden kalt en I2C-ryggsekk. Ryggsekken gjør to I2C-ledninger, SDA og SCL, om til de 16 ledningene skjermen trenger. Skjermen bruker altså bare fire pinner: strøm, jord, SDA og SCL.

Ryggsekken svarer på adresse 0x27 eller 0x3F. Den har en blå knott for kontrasten, og en jumper som må sitte på for at bakgrunnslyset skal lyse.

Den brukes til tekst når et kort har få pinner til overs.
