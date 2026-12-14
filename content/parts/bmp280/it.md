<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **BMP280** misura la pressione dell'aria e la temperatura. La pressione dell'aria è il peso dell'aria sopra di te: circa 1013 hPa al livello del mare, e meno man mano che sali. Quindi una scheda che conosce la pressione può calcolare la sua altezza, circa 1 m ogni 0,12 hPa. La pressione scende anche prima del maltempo, ed è per questo che i barometri prevedono la pioggia.

Sta su una piccola scheda viola con sei pin: VCC, GND, SCL, SDA, CSB e SDO. Non c'è un regolatore, quindi funziona solo a 3,3 V: 5 V su VCC lo danneggiano. Lasciando CSB com'è parla I2C, all'indirizzo 0x76, o 0x77 se colleghi SDO in alto. Porta CSB in basso e passa a SPI finché non lo spegni: SCL diventa il clock, SDA l'ingresso dati e SDO l'uscita dati.

Il chip contiene i propri numeri di calibrazione. Una libreria li legge una volta e li usa per trasformare ogni lettura grezza in gradi e pascal.
