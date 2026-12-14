<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dieses **LCD 1602** hat hinten eine kleine Platine, den I2C-Adapter. Der Adapter macht aus zwei I2C-Drähten, SDA und SCL, die 16 Drähte, die das Display braucht. So braucht das Display nur vier Pins: Versorgung, Masse, SDA und SCL.

Der Adapter antwortet unter der Adresse 0x27 oder 0x3F. Er hat einen blauen Drehknopf für den Kontrast und eine Steckbrücke, die gesteckt sein muss, damit die Hintergrundbeleuchtung leuchtet.

Er wird für Text verwendet, wenn ein Board nur wenige freie Pins hat.
