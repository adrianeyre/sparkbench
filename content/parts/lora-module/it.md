<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo LoRa** è una radio a lungo raggio. Usa un chip come l'SX1278 o l'RFM95 e sparge ogni pacchetto su una banda larga in «chirp» che salgono, così anche un segnale minuscolo si riesce ancora a sentire: qualche chilometro in aperta campagna, con una batteria che dura mesi. In cambio è lento, e manda solo poche centinaia di byte al secondo.

La scheda ha otto pin: GND, 3.3V, MISO, MOSI, SCK e NSS per l'SPI, RST per resettarlo, e DIO0, che va a HIGH quando un pacchetto è stato inviato o è arrivato. Funziona solo a 3,3 V. La radio sta sotto lo schermo di metallo, e la molla arrotolata è la sua antenna.

Due moduli LoRa si sentono solo quando hanno in comune quattro cose: la frequenza (per esempio 433 MHz), lo spreading factor (da 7 a 12: più alto è più lento ma arriva più lontano), la larghezza di banda (per esempio 125 kHz) e la sync word (0x12 a meno che tutti e due i programmi non la cambino). La libreria `LoRa` in C e il modulo `lora` in Python le impostano. Va bene per stazioni meteo, sensori nei campi e radiofari.
