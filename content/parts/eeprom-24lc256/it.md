<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

La **24LC256** è una EEPROM: conserva 32 KB di dati, 32.768 byte, anche senza alimentazione. Una scheda la scrive e la legge via I2C, usando un indirizzo di due byte per ogni byte.

Scrive a pagine di 64 byte. Una scrittura che supera la fine di una pagina riparte dall'inizio della stessa pagina. Dopo ogni scrittura il chip è occupato fino a 5 ms e non risponde sul bus, quindi il programma deve aspettare o riprovare.

**A0**, **A1** e **A2** impostano il suo indirizzo da 0x50 a 0x57. Finché **WP** è HIGH, ignora le scritture. Funziona da 2,5 V a 5,5 V, e ogni byte si può scrivere circa un milione di volte.

Si usa per conservare impostazioni, record di punteggio e letture registrate anche dopo un'interruzione di corrente.
