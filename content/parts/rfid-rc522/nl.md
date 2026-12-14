<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **RC522 RFID-lezer** leest kaarten en sleutelhangers die een paar centimeter ver gehouden worden, via radio op 13,56 MHz. De koperen lus rond het printje is de antenne. Elke kaart heeft een unieke ID, zijn UID, die een bord via SPI leest om de ene kaart van de andere te onderscheiden.

De kaarten zijn MIFARE Classic 1K: naast de UID heeft elke kaart 1 KB geheugen in 64 blokken van 16 bytes. Een programma kan de blokken lezen en schrijven nadat het de juiste sleutel heeft gegeven, dus een kaart kan een naam, een saldo of een teller bevatten. Blok 0 bevat de UID en kan niet worden veranderd.

In de simulator houdt de Stimulus **Tag bij de lezer** de kaart, de sleutelhanger of een onbekende kaart bij de lezer, of niets. Elk heeft zijn eigen UID, en wat een programma naar een kaart schrijft, blijft erop staan tot het einde van de run.

Hij werkt alleen op 3,3 V: 5 V op zijn 3.3V-pin beschadigt hem. Zijn SDA-pin is de SPI-chipselectie.

Hij is geschikt voor deursloten, inchecken en alles wat opengaat voor de juiste kaart.
