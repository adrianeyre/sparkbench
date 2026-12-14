<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **vindflöjel** talar om åt vilket håll vinden blåser. Dess stjärt vrider en magnet över åtta reedbrytare, var och en med ett eget motstånd; mellan två brytare sluts båda, så den har 16 lägen, vart och ett med sin egen resistans, från 688 Ω till 120 kΩ.

Den har två trådar, A och B. Sätt ett motstånd på 10 kΩ från den ena tråden till 5 V och den andra tråden till GND, och läs mitten på en analog Pinne: varje riktning ger sin egen spänning. Matcha värdet mot det närmaste värdet i en tabell över de 16 riktningarna (norr är 33 kΩ, öster 1 kΩ, söder 3,9 kΩ, väster 120 kΩ).

Ställ in **Vindriktning** i steg om 22,5° under en Körning; den hoppar till den närmaste av sina 16 riktningar.
