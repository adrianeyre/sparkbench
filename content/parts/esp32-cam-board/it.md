<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile ESP32-CAM** è una scheda Wi-Fi ESP32 a 3,3 V con una piccola fotocamera sopra. Durante un'esecuzione scegli l'immagine davanti alla fotocamera, e il tuo programma MicroPython la legge con il modulo `camera`, per esempio per accorgersi quando qualcosa cambia.

Ha un LED flash bianco molto luminoso su GPIO 4 e uno slot per schede microSD. Lo slot usa i GPIO 2, 4 e da 12 a 15, quindi quei pin sono occupati quando si usa una scheda. Non ha una sua presa USB: una vera si programma con un adattatore da USB a seriale sui suoi pin U0T e U0R.

Usala per progetti con la fotocamera: accendere una luce quando arriva qualcuno, o mandare un messaggio via Wi-Fi. In Sparkbench la rete è una rete finta dentro il tuo browser.
