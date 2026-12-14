<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**nRF24L01** è una piccola radio a 2,4 GHz. Invia brevi messaggi, fino a 32 byte ciascuno, ad altri moduli nRF24L01 attraverso una stanza. Una scheda lo configura e gli passa i messaggi via SPI (CE, CSN, SCK, MOSI e MISO). Il suo pin IRQ va LOW quando arriva un messaggio o finisce un invio.

Due radio si sentono solo quando concordano su tutto: lo stesso canale (da 0 a 125), la stessa velocità dati (250 kbps, 1 Mbps o 2 Mbps), la stessa dimensione del payload, e un indirizzo di cinque byte su cui scrive chi invia e su cui chi riceve ha una pipe di lettura aperta. Chi riceve deve essere in ascolto. Quando un messaggio arriva, il ricevitore rimanda una conferma, così chi invia sa che è arrivato.

Funziona solo a 3,3 V: 5 V lo danneggiano, anche se i suoi pin di segnale accettano i livelli di una scheda a 5 V. Inviare assorbe brevi picchi di corrente, quindi metti un condensatore da 10 µF tra VCC e GND proprio sul modulo. Senza, la radio si resetta o perde messaggi. Il suo connettore 2×4 non entra in una breadboard, quindi sta sul Banco e colleghi i fili ai suoi pin.
