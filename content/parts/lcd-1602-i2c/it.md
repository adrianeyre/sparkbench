<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Questo **LCD 1602** ha una piccola scheda sul retro chiamata backpack I2C. Il backpack trasforma due fili I2C, SDA e SCL, nei 16 fili che servono allo schermo. Così lo schermo usa solo quattro pin: alimentazione, massa, SDA e SCL.

Il backpack risponde all'indirizzo 0x27 o 0x3F. Ha una manopola blu per il contrasto e un ponticello che deve essere inserito perché la retroilluminazione si accenda.

Si usa per il testo quando una scheda ha pochi pin liberi.
