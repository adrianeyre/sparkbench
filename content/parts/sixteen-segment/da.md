<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **16-segment-display** viser ét tegn med seksten stavformede LED'er og et punkt. Ud over omridset af et 7-segment-ciffer (hvor top-, bund- og midterstreg er delt i to) har det seks indre streger: tre, der går op fra midten, og tre, der går ned.

Med dem kan det tegne bogstaver såvel som tal, ligesom bogstaverne på et gammeldags skilt.

På denne version med fælles katode er alle LED-katoderne forbundet til COM-benet. Forbind COM til 0 V, og driv hvert segmentben højt gennem sin egen modstand. Flere af disse kan multiplekses, ét tegn ad gangen, ligesom et 4-cifret display.

Det bruges til at vise bogstaver og korte ord.
