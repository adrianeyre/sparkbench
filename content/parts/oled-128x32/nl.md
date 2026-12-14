<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dit **oled-scherm** is een dunne strook, 128 pixels breed en 32 hoog. Oled-pixels maken hun eigen licht, dus er is geen achtergrondverlichting.

Het praat via I2C, op de twee draden SDA en SCL, op adres 0x3C. Het gebruikt dezelfde chip als het grotere oled-scherm, de SSD1306, dus dezelfde code tekent erop.

Het wordt gebruikt voor een slanke statusregel op kleine bouwsels.
