<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This **colour touchscreen** is 2.4 inches, with 240 by 320 pixels. The screen talks over SPI, like the smaller TFT.

On top is a clear touch panel with its own chip, the XPT2046, on its own pins: T_CLK, T_CS, T_DIN, T_DO and T_IRQ. When you press, the chip measures where. T_IRQ goes low while it is pressed. In Sparkbench, click the screen during a Run to touch it.

It is used for buttons, graphs and dashboards in colour.
