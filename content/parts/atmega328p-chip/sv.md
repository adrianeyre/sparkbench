<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATmega328P** är mikrokontrollern på en Arduino Uno, ensam i ett chip med 28 ben. Den kör samma Program, i C eller Python, med samma Ben-nummer D0 till D13 och A0 till A5.

På ett kopplingsdäck måste du ge den det som Uno-kortet ger den: 5 V på VCC (Ben 7) och AVCC (Ben 20), GND på Ben 8 och 22, och ett pull-up-motstånd på 10 kΩ från RESET (Ben 1) till 5 V.

Dess Inställning **Klocka** är **Intern 8 MHz**, som inte behöver något mer, eller **Extern kristall**: då behöver den en kristall på 16 MHz mellan XTAL1 och XTAL2 (Ben 9 och 10), med en kondensator på 22 pF från var och en till GND.
