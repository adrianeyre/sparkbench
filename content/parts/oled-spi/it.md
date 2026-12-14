<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Questo **schermo OLED** è quello da 0,96 pollici, 128 per 64, ma comunica via SPI invece che I2C. L'SPI è più veloce, quindi le animazioni sono fluide.

Ha sette pin. D0 è il clock (SCK) e D1 è l'ingresso dati (MOSI). CS sceglie lo schermo, DC dice se un byte è un comando o un'immagine, e RES lo riavvia.

Si usa per grafici e animazioni veloci.
