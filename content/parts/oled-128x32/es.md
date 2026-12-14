<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Esta **pantalla OLED** es una tira fina, de 128 píxeles de ancho y 32 de alto. Los píxeles OLED hacen su propia luz, así que no hay retroiluminación.

Habla por I2C, en los dos cables SDA y SCL, en la dirección 0x3C. Usa el mismo chip que el OLED más grande, el SSD1306, así que el mismo código dibuja en ella.

Se usa para una línea de estado delgada en montajes pequeños.
