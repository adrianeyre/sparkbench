<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **OLED-skjermen** er en tynn stripe, 128 piksler bred og 32 høy. OLED-piksler lager sitt eget lys, så det er ikke noe baklys.

Den snakker over I2C, på de to ledningene SDA og SCL, på adresse 0x3C. Den bruker samme brikke som den større OLED-en, SSD1306, så samme kode tegner på den.

Den brukes til en slank statuslinje på små bygg.
