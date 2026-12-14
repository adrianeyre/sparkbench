<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ATmega328P** è il microcontrollore di un Arduino Uno, da solo in un chip a 28 pin. Esegue gli stessi programmi, in C o Python, con gli stessi numeri di pin da D0 a D13 e da A0 a A5.

Su una breadboard devi dargli quello che gli dà la scheda dell'Uno: 5 V su VCC (pin 7) e AVCC (pin 20), GND sui pin 8 e 22, e una resistenza di pull-up da 10 kΩ da RESET (pin 1) a 5 V.

La sua impostazione **Clock** è **Interno 8 MHz**, che non ha bisogno di altro, oppure **Quarzo esterno**: allora serve un quarzo da 16 MHz tra XTAL1 e XTAL2 (pin 9 e 10), con un condensatore da 22 pF da ciascuno a GND.
