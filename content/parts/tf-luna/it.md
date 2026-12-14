<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **TF-Luna** è un piccolo lidar: manda impulsi di luce infrarossa invisibile e misura il tempo del loro ritorno per calcolare la distanza da **0,2 a 8 m**, 100 volte al secondo. Riporta anche quanto era forte il riflesso e la sua temperatura.

Il suo cavo a sei vie ha 5V, RXD/SDA, TXD/SCL, GND, CONFIG e MUX. Funziona da 3,7 V a 5,2 V, ma le sue linee di segnale sono a 3,3 V. Con CONFIG lasciato scollegato manda un pacchetto di 9 byte su TXD a 115200 baud (comincia con 0x59 0x59). Con CONFIG collegato a GND diventa invece un dispositivo I2C all'indirizzo 0x10; non ha resistenze di pull-up sue, quindi il bus ne ha bisogno.

Va bene per sensori di parcheggio, droni che mantengono la quota e robot che fanno la mappa di una stanza. Su un robot nell'Arena misura la vera distanza davanti.
