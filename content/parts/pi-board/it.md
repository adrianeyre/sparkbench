<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **computer a scheda singola in stile Pi** è un computer piccolo ma completo, costruito attorno al chip BCM2711. Qui esegue un solo programma Python dopo un breve avvio.

Si mette accanto alla breadboard. I suoi pin dell'header funzionano a 3,3 V e usano i numeri BCM, quindi GPIO 17 è LED(17) nel codice. Ha anche una presa USB che puoi collegare a quella di un'altra scheda.

Usalo per eseguire Python che pilota LED, pulsanti e motori con la libreria gpiozero, e per parlare con una scheda a microcontrollore via USB usando la seriale.
