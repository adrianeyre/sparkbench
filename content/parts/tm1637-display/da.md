<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dette **4-cifrede display** viser tal på fire 7-segment-cifre, med et kolon i midten til ure.

Det bruger sin egen to-ledningers protokol på CLK og DIO. TM1637-chippen på bagsiden holder cifrene tændt, så boardet kun sender en besked, når de ændrer sig.

Det bruges til ure, timere og resultattavler.
