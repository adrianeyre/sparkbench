<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Questo **schermo OLED** misura 1,3 pollici, un po' più grande del solito da 0,96 pollici. Ha 128 per 64 pixel e comunica via I2C.

Il suo chip è l'SH1106, non l'SSD1306. L'SH1106 ha 132 colonne di memoria e mostra le colonne da 2 a 129. Se usi un driver per l'SSD1306, l'immagine si sposta di due pixel e lascia una striscia sul bordo. Usa invece il driver SH1106.

Si usa per testo e icone più grandi.
