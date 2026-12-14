## title

En stadig skena

## summary

En regulator gör en hög, svajig spänning till en stadig lägre. Bygg en skena från en 18 V-källa.

## complete

Regulatorn sänkte 18 V till en stadig lägre spänning, och lysdioden lyste med den. En 7805 ger 5 V, en 7812 ger 12 V och en AMS1117 ger 3,3 V. Den extra spänningen blir värme i regulatorn. De två kondensatorerna jämnar ut topparna.

## step:add-regulator

Källan ger 18 V. Lägg till en **regulator**. Vilken som helst duger, som **7805**, **7812** eller **AMS1117**. Koppla dess **IN**-ben till +skenan och dess **GND**-ben till −skenan. Låt **OUT** vara fri.

## step:add-lamp

Lägg till ett **motstånd** och en **röd lysdiod** efter **OUT**-benet. Sätt motståndet till 1 kΩ. Sätt lysdiodens korta ben på −skenan. Tryck på **Kör**. Lysdioden tänds, och utgången ligger långt under 18 V.

## step:add-capacitors

Lägg till två **elektrolytkondensatorer på 63 V** för att jämna ut skenan. 18 V vore för mycket för en liten på 16 V. Sätt en mellan **IN** och **GND**, och en mellan **OUT** och **GND**. Deras långa ben går till den högre spänningen. Sätt den på **IN** till 100 µF och den på **OUT** till 1 µF. Tryck på **Kör**.

## hint:needs-regulator

Dra en **regulator** från lådan **Delar** till kortet.

## hint:input-not-wired

Regulatorns **IN**-ben måste gå till +skenan.

## hint:ground-not-wired

Regulatorns **GND**-ben måste gå till −skenan.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-led

Lägg till en **lysdiod** efter regulatorns **OUT**-ben.

## hint:output-voltage

Regulatorns utgång stämmer inte. Kontrollera att alla tre ben är kopplade.

## hint:output-low

Knappt någon spänning kommer ut. Kontrollera att **IN** sitter på +skenan och **GND** på −skenan.

## hint:output-high

Utgången är lika hög som källan. Kontrollera att **OUT** är benet som matar lysdioden.

## hint:led-current

Lysdiodens ström stämmer inte. Är motståndet satt till 1 kΩ?

## hint:led-dark

Lysdioden är mörk. Sitter den rätt väg och är den kopplad till **OUT**-benet?

## hint:needs-capacitors

Lägg till två **kondensatorer**, en på varje sida om regulatorn.

## hint:cap-not-wired

Det korta benet på varje kondensator går till −skenan.

## deeper:wasted-heat

En linjär regulator bränner av det den inte använder. En 7805 på 18 V sänker 13 V. Med 100 mA som flyter blir det 13 × 0,1 = 1,3 W värme. Därför slösar ett stort spänningsfall energi och blir varmt.

## deeper:dropout

En regulator behöver att ingången ligger lite över utgången för att fungera. En 7805 behöver ungefär 7 V in. Regulatorer med lågt spänningsfall, som LM2940, LP2950 och AMS1117, klarar sig med mycket mindre.
