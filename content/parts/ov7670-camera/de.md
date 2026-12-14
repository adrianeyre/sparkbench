<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Die **OV7670** ist ein kleines Kameramodul: ein Bildsensor mit 640 × 480 Pixeln hinter einer Linse in einer Schraubfassung. Ein Board richtet sie ein, indem es über SCCB (I2C unter Adresse 0x21, an SIOC und SIOD) in ihre Register schreibt, gibt ihr an XCLK einen Takt und liest jedes Bild Byte für Byte von D0–D7, getaktet durch PCLK, HREF und VSYNC.

Ihre 2 × 9-Stiftleiste hat 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET und PWDN. SIOC und SIOD brauchen 4,7-kΩ-Pull-up-Widerstände nach 3,3 V, die das Modul nicht hat. Sie läuft nur mit 3,3 V: 5 V beschädigen sie. RESET ist auf der Platine auf high und PWDN auf low gezogen.

Wähle während eines Starts das **Bild vor der Kamera**; ein Programm, das ein Bild liest, sieht dieses Bild.
