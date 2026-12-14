<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATmega328P** er mikrokontrolleren på en Arduino Uno, helt alene i en brikke med 28 pinner. Den kjører de samme programmene, i C eller Python, med de samme pinnenumrene D0 til D13 og A0 til A5.

På et koblingsbrett må du gi den det Uno-kortet gir den: 5 V på VCC (pinne 7) og AVCC (pinne 20), GND på pinne 8 og 22, og en pull-up på 10 kΩ fra RESET (pinne 1) til 5 V.

Innstillingen **Klokke** er **Intern 8 MHz**, som ikke trenger noe annet, eller **Ekstern krystall**: da trenger den en krystall på 16 MHz mellom XTAL1 og XTAL2 (pinne 9 og 10), med en kondensator på 22 pF fra hver av dem til GND.
