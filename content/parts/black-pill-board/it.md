<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile Black Pill** è una scheda veloce a 3,3 V costruita attorno all'STM32F411, un chip ARM Cortex-M4 che va a 100 MHz. Somiglia alla scheda in stile Blue Pill, ma ha una presa USB-C, più memoria e un pulsante utente con la scritta KEY.

I suoi pin hanno il nome della porta, come PA0 e PB7. I pin segnati FT accettano 5 V; gli altri no. Il suo LED blu su PC13 si accende quando il pin è LOW, e il pulsante KEY è collegato a PA0.

Si programma in C o MicroPython, dove i pin si chiamano per esempio "C13" o "A0".
