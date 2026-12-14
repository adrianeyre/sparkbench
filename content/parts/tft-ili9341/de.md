<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dieser **Farb-Touchscreen** misst 2,4 Zoll und hat 240 mal 320 Pixel. Das Display spricht über SPI, wie das kleinere TFT.

Obendrauf liegt ein klares Touchpanel mit eigenem Chip, dem XPT2046, an eigenen Pins: T_CLK, T_CS, T_DIN, T_DO und T_IRQ. Drückst du, misst der Chip, wo. T_IRQ geht auf low, solange gedrückt wird. In Sparkbench klickst du während eines Starts auf das Display, um es zu berühren.

Er wird für Tasten, Diagramme und Dashboards in Farbe verwendet.
