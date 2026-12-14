<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**OV7670** er en liten kameramodul: en 640 × 480 bildesensor bak en linse i en gjenget holder. Et kort setter den opp ved å skrive til registrene over SCCB (I2C på adresse 0x21, på SIOC og SIOD), gir den en klokke på XCLK, og leser hvert bilde én byte om gangen fra D0–D7, styrt i tid av PCLK, HREF og VSYNC.

Pinnerekken på 2 × 9 har 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET og PWDN. SIOC og SIOD trenger pull-up-motstander på 4,7 kΩ til 3,3 V, som modulen ikke har. Den går bare på 3,3 V: 5 V ødelegger den. RESET er trukket høy og PWDN lav på kortet.

Velg **Bilde foran kameraet** under en kjøring; et Program som leser et bilde, ser det bildet.
