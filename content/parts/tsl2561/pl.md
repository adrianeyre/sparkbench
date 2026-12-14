<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TSL2561** to czujnik światła, który mierzy w luksach, jednostce tego, jak jasne światło wydaje się ludziom. W środku są dwie fotodiody: jedna widzi światło widzialne i podczerwone, a druga tylko podczerwone. Po odjęciu jednej od drugiej zostaje światło, które widzi oko, więc mierzy poprawnie w słońcu, przy żarówkach i przy diodach LED.

Mała płytka ma sześć pinów: VCC, GND, SCL, SDA, ADDR i INT. Nie ma stabilizatora, więc potrzebuje **3,3 V**: 5 V ją uszkadza. ADDR wybiera adres I2C: połączony z GND to 0x29, niepodłączony to 0x39, a połączony z VCC to 0x49, więc do trzech układów może dzielić jedną magistralę. INT przechodzi w stan niski, gdy światło wyjdzie poza okno ustawione przez płytkę.

Nadaje się do światłomierzy, lamp, które włączają się o zmierzchu, i ekranów, które ściemniają się w ciemności.
