<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4026** är en dekadräknare som själv driver en 7-segmentsdisplay. Koppla dess utgångar a till g till en display med gemensam katod.

Varje gång CLK går från låg till hög räknar den upp ett steg och visar den nya siffran. Efter 9 visar den 0 igen.

DEI måste vara hög för att displayen ska lysa. CO går hög när den går från 9 till 0, så den kan klocka chipet för nästa siffra. RST hög sätter den till 0.

Det är ett CMOS-chip som går på 3 V till 15 V. Dess utgångar är svaga, så en display på den lyser svagt men behöver inga motstånd.
