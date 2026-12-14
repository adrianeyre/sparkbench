<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **lettore RFID RC522** legge schede e portachiavi tenuti a pochi centimetri, via radio a 13,56 MHz. L'anello di rame intorno alla scheda è la sua antenna. Ogni scheda ha un ID unico, il suo UID, che una scheda legge via SPI per distinguere una tessera dall'altra.

Le tessere sono MIFARE Classic 1K: oltre all'UID, ciascuna contiene 1 KB di memoria in 64 blocchi da 16 byte. Un Programma può leggere e scrivere i blocchi dopo aver dato la chiave giusta, così una tessera può portare un nome, un saldo o un conteggio. Il blocco 0 contiene l'UID e non si può cambiare.

Nel simulatore lo Stimolo **Tag al lettore** tiene davanti al lettore la tessera, il portachiavi o una tessera sconosciuta, oppure nessuna. Ognuno ha un proprio UID, e ciò che un Programma scrive su una tessera resta lì per il resto dell'esecuzione.

Funziona solo a 3,3 V: 5 V sul suo pin 3.3V lo danneggiano. Il suo pin SDA è il chip select SPI.

Va bene per serrature, registrazione degli accessi e tutto ciò che si apre con la tessera giusta.
