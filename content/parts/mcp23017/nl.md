<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MCP23017** voegt zestien pinnen toe via I2C, in twee poorten van acht: **GPA0**–**GPA7** en **GPB0**–**GPB7**. Elke pin kan een ingang of een uitgang zijn, en elke ingang kan een zwakke pull-up inschakelen, dus een knop naar massa heeft niets anders nodig.

Uitgangen sturen beide kanten op en kunnen een led van beide kanten laten branden. **INTA** en **INTB** melden het bord als een ingang verandert, en onthouden welke pin veranderde en hoe de poort er op dat moment uitzag.

**A0**, **A1** en **A2** stellen zijn adres in van 0x20 tot 0x27. **RESET** moet HIGH gehouden worden, anders blijft de chip in reset en antwoordt hij nergens op. Hij werkt op 1,8 V tot 5,5 V.

Hij wordt gebruikt voor grote knoppenpanelen, rijen leds en alles wat meer pinnen nodig heeft dan een bord heeft.
