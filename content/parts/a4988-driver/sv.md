<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Stegmotordrivaren A4988** är ett litet kort som driver en bipolär stegmotor som NEMA 17. Varje puls på STEP flyttar motorn ett steg, och DIR bestämmer åt vilket håll.

MS1, MS2 och MS3 väljer mikrosteg: hela, halva, fjärdedels, åttondels eller sextondels steg, för mjukare rörelse. En liten justering ställer in strömgränsen för att skydda motorn. Logiken matas på VDD och motorn från VMOT, 8 till 35 V. Att slå på motormatningen utan logikmatningen är ett misstag.

Den är drivaren i många 3D-skrivare och CNC-maskiner.
