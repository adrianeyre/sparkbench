<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dieses **OLED-Display** ist ein dünner Streifen, 128 Pixel breit und 32 hoch. OLED-Pixel machen ihr eigenes Licht, es gibt also keine Hintergrundbeleuchtung.

Es spricht über I2C, auf den zwei Drähten SDA und SCL, unter der Adresse 0x3C. Es nutzt denselben Chip wie das größere OLED, den SSD1306, sodass derselbe Code darauf zeichnet.

Es wird für eine schlanke Statuszeile bei kleinen Aufbauten verwendet.
