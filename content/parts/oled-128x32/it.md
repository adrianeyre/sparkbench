<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Questo **schermo OLED** è una striscia sottile, larga 128 pixel e alta 32. I pixel OLED fanno luce da sé, quindi non c'è retroilluminazione.

Comunica via I2C, sui due fili SDA e SCL, all'indirizzo 0x3C. Usa lo stesso chip dell'OLED più grande, l'SSD1306, quindi lo stesso codice ci disegna sopra.

Si usa per una sottile riga di stato nei piccoli montaggi.
