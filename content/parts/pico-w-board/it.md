<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile Pico W** è la scheda in stile Pico con il Wi-Fi in più. Ha lo stesso chip RP2040, gli stessi 40 pin nello stesso ordine e la stessa logica a 3,3 V, più un chip Wi-Fi sotto un piccolo schermo metallico, con l'antenna stampata all'estremità della scheda.

Il suo LED è collegato al chip Wi-Fi, non all'RP2040. In MicroPython lo accendi con `Pin("LED")`; `Pin(25)` non fa niente di visibile. Tieni i segnali a 5 V lontani dai suoi pin.

Usala per progetti MicroPython o C che comunicano via Wi-Fi: inviare le letture di un sensore a un server e rileggerle su un'altra scheda. In Sparkbench la rete è finta, dentro il tuo browser.
