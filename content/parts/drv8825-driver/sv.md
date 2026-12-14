<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Stegmotordrivaren DRV8825** fungerar som A4988: pulser på STEP flyttar en bipolär stegmotor, och DIR bestämmer riktningen. Den tål upp till 45 V och kan dela varje steg i 32 mikrosteg.

Den gör sin egen logikmatning från motormatningen, så den har ingen VDD-pinne. M0, M1 och M2 väljer mikrostegets storlek, och FLT-pinnen går låg om chipet stängs av.

Den används där en stegmotor behöver mer spänning eller mjukare rörelse.
