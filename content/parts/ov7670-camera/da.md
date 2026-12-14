<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**OV7670** er et lille kameramodul: en billedsensor på 640 × 480 bag en linse i en holder med gevind. Et board stiller det op ved at skrive til dets registre over SCCB (I2C på adresse 0x21, på SIOC og SIOD), giver det en clock på XCLK og læser hvert billede én byte ad gangen fra D0–D7, styret i tid af PCLK, HREF og VSYNC.

Dets 2 × 9-liste har 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET og PWDN. SIOC og SIOD skal have pull-ups på 4,7 kΩ til 3,3 V, som modulet ikke har. Det kører kun på 3,3 V: 5 V ødelægger det. RESET er trukket høj og PWDN lav på printet.

Vælg **Billede foran kameraet** under en kørsel; et program, der læser et billede, ser det billede.
