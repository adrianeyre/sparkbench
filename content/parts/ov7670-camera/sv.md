<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**OV7670** är en liten kameramodul: en bildsensor på 640 × 480 bakom en lins i en gängad hållare. Ett kort ställer in den genom att skriva till dess register via SCCB (I2C på adress 0x21, på SIOC och SIOD), ger den en klocka på XCLK och läser varje bildruta en byte i taget från D0–D7, i takt med PCLK, HREF och VSYNC.

Dess 2 × 9-kontaktlist har 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET och PWDN. SIOC och SIOD behöver pull-ups på 4,7 kΩ till 3,3 V, som modulen inte har. Den går bara på 3,3 V: 5 V skadar den. RESET är uppdragen hög och PWDN neddragen låg på kortet.

Välj **Bild framför kameran** under en Körning; ett Program som läser en bildruta ser den bilden.
