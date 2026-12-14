<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **relè reed** è un interruttore reed dentro una piccola bobina, nel contenitore di un chip a 8 pin.

Metti 5 V ai capi della bobina, da COIL+ (pin 1) a COIL− (pin 8), e il suo campo magnetico avvicina le lamelle, chiudendo l'interruttore tra i pin 4 e 5. I due lati sono separati, quindi può commutare un circuito separato.

La sua bobina ha bisogno solo di circa 10 mA e ha un diodo dentro, quindi un pin di un microcontrollore può pilotarla direttamente. I suoi contatti possono portare fino a 0,5 A.
