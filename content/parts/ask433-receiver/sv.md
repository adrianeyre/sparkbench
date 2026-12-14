<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**433 MHz-mottagaren** är den lyssnande halvan av 433 MHz-radiolänken. När en 433 MHz-sändare på samma frekvens sänder, kopierar mottagaren dess pulser till sin DATA-Pinne, så att det mottagande kortet ser samma HÖG och LÅG som det sändande kortet gjorde.

Det är ett långt grönt kort med fyra Pinnar: VCC, DATA, DATA och GND (de två DATA-Pinnarna är ihopkopplade). Den behöver 5 V: under ungefär 4,5 V hör den ingenting. Dess gröna spole med mässingskärnan ställer in den, och dess LM358-chip gör om den svaga radiosignalen till rena logiknivåer. En 17 cm lång tråd i ANT-hålet hjälper.

När ingenting sänds skruvar mottagaren upp förstärkningen helt, och DATA pladdrar med slumpmässigt brus. Därför använder ett Program biblioteket RadioHead (`RH_ASK`): det väntar på ett startmönster, avkodar meddelandet och kontrollerar dess summa, så att bruset ignoreras. Sändaren och mottagaren måste använda samma hastighet, till exempel 2000 bitar per sekund. Den passar för dörrklockor, fjärrkontroller och sensorfyrar.
