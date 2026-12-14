<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **grafisk LCD** visar 128 gånger 64 mörka pixlar på en ljus, bakgrundsbelyst panel. Dess ST7920-styrkrets kan prata på åtta parallella datatrådar, eller seriellt på bara tre.

För seriellt läge, koppla **PSB** till 0 V. Då blir **RS** chipval (hög för att lyssna), **R/W** bär datan och **E** är klockan. Om PSB lämnas öppen håller kortets pull-up skärmen i parallellt läge och den bryr sig inte om de seriella trådarna.

Driv den med 5 V på VDD och VSS, och tänd bakgrundsbelysningen från BLA (+) och BLK (−). Biblioteket U8g2 ritar i en bild i minnet och skickar sedan allt på en gång.

Den används för menyer, grafer och stor, lättläst text.
