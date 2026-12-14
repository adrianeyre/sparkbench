<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Den här **OLED-skärmen** är en smal remsa, 128 pixlar bred och 32 hög. OLED-pixlar gör sitt eget ljus, så det finns ingen bakgrundsbelysning.

Den pratar via I2C, på de två ledningarna SDA och SCL, på adress 0x3C. Den använder samma chip som den större OLED:en, SSD1306, så samma kod ritar på den.

Den används för en smal statusrad i små bygge.
