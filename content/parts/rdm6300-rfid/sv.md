<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RDM6300** läser EM4100-taggar på **125 kHz**, den äldre sortens kort och nyckelbrickor som används för dörrar och stämpelklockor. Den behöver inget bibliotek för att starta: när en tagg kommer nära dess platta antennspole skickar den taggens ID ut på **TX** med **9600 baud**, om och om igen så länge taggen är kvar.

Varje meddelande är 14 byte: **0x02** i början, **10 hextecken** (en versionsbyte och det 4 byte långa ID:t), **2 hextecken** kontrollsumma (alla fem byte XOR:ade ihop) och **0x03** i slutet. Koppla dess TX till kortets RX; dess RX används inte.

Den drivs bara med **5 V**. Dess taggar är inte samma som MIFARE-kort på 13,56 MHz: en RC522 eller PN532 kan inte läsa dem, och den kan inte läsa deras. Använd Stimulus **Bricka vid läsaren** för att välja en tagg. Den passar för dörrpassage, stämpelklockor och matautomater för husdjur som känner igen varje tagg.
