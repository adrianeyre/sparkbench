<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX9814-mikrofonmodulen** är en mikrofon med automatisk förstärkningsreglering (AGC): den skruvar ner sin egen förstärkning för höga ljud och upp för tysta, så att utgången håller ungefär samma storlek. Det passar för att spela in röster, men gör den dålig på att skilja högt från tyst.

Dess Pinnar är AR, OUT, GAIN, VDD (2,7–5,5 V) och GND. OUT vilar på 1,25 V och svänger högst ungefär 1 V åt vardera hållet. GAIN bestämmer den högsta förstärkningen: öppen 60 dB, till GND 50 dB, till VDD 40 dB. AR bestämmer hur snabbt förstärkningen ändras; lämna den öppen.

Ställ in **Ljudnivå** (dB) och **Ljudets tonhöjd** under en Körning; läs OUT på en analog Pinne som för MAX4466.
