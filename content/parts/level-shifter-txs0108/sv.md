<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Nivåväxlaren TXS0108** förenar två logikspänningar på åtta ledningar på en gång, i båda riktningarna, utan riktningsstift. A-sidan går på den lägre spänningen, från 1,2 till 3,6 V på VA; B-sidan på den högre, från 1,65 till 5,5 V på VB. En hög nivå på A1 kommer ut som hög nivå med VB:s spänning på B1, och en 5 V hög nivå på B1 kommer ut på A1 med högst VA.

Den sitter på ett litet kort med två rader: VA, A1 till A8 och OE på den ena, VB, B1 till B8 och GND på den andra. OE måste vara hög (koppla den till VA) för att kanalerna ska fungera; låg flyter båda sidorna. VA måste alltid vara den lägre matningen.

Varje kanal släpper igenom signaler via en brytare med svaga pull-up-motstånd, så den passar för logikingångar, som utgången från en 5 V-sensor in till ett 3,3 V-kort, men inte för lysdioder eller andra laster som behöver ström.
