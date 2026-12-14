<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ten **LCD 1602** ma z tyłu małą płytkę zwaną nakładką I2C. Nakładka zamienia dwa przewody I2C, SDA i SCL, na 16 przewodów, których potrzebuje ekran. Dzięki temu ekran używa tylko czterech pinów: zasilania, masy, SDA i SCL.

Nakładka odpowiada pod adresem 0x27 lub 0x3F. Ma niebieskie pokrętło do kontrastu i zworkę, która musi być założona, żeby podświetlenie się zapaliło.

Używa się go do tekstu, gdy płytka ma mało wolnych pinów.
