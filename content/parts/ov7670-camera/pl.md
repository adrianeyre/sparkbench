<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**OV7670** to mały moduł kamery: przetwornik obrazu 640 × 480 za soczewką w gwintowanej oprawce. Płytka ustawia go, zapisując jego rejestry przez SCCB (I2C pod adresem 0x21, na SIOC i SIOD), daje mu zegar na XCLK i czyta każdą klatkę bajt po bajcie z D0–D7, w rytmie PCLK, HREF i VSYNC.

Jego złącze 2 × 9 ma 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET i PWDN. SIOC i SIOD potrzebują rezystorów podciągających 4,7 kΩ do 3,3 V, których moduł nie ma. Pracuje tylko na 3,3 V: 5 V go uszkadza. RESET jest na płytce podciągnięty do stanu wysokiego, a PWDN ściągnięty do niskiego.

Wybierz **Obraz przed kamerą** podczas Uruchomienia; Program, który czyta klatkę, widzi ten obraz.
