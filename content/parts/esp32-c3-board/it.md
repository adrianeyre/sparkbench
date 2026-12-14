<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile ESP32-C3** è una minuscola scheda a 3,3 V costruita attorno al chip ESP32-C3. A differenza dell'ESP32 più grande, ha un solo core di processore RISC-V, Wi-Fi e Bluetooth LE, e un suo USB, con una piccola antenna in ceramica a un'estremità.

Ha 13 pin GPIO, e i GPIO da 0 a 4 possono leggere tensioni analogiche. Il pulsante BOOT è collegato a GPIO 9, così il tuo programma lo può leggere come un pulsante (premuto è LOW). Il suo LED blu è su GPIO 8 e si accende quando quel pin è LOW. Tieni i segnali a 5 V lontani dai suoi pin.

Usala, in C o MicroPython, per piccoli apparecchi Wi-Fi come un pulsante del campanello che manda un messaggio alla rete. In Sparkbench la rete è una rete finta dentro il tuo browser.
