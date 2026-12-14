<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i XIAO-stil** är ett tumstort 3,3 V-kort byggt kring SAMD21, ett ARM-chip. Det har 11 stift, D0 till D10, längs två kanter, med halva hål så att det också kan lödas fast plant på ett annat kort.

Stift A0 (D0) är en **DAC**: analogWrite på det ger en äkta spänning från 0 till 3,3 V. Alla andra stift kan läsa analoga spänningar, och de flesta kan göra PWM.

Det kör C eller MicroPython, som kallar dess stift A0_D0 till A10_D10. Dess gula användarlysdiod lyser när dess stift är LÅG. Dess stift tål bara 3,3 V.
