<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Den här **färgpekskärmen** är 2,4 tum, med 240 gånger 320 pixlar. Skärmen pratar via SPI, som den mindre TFT:n.

Ovanpå sitter en klar pekpanel med ett eget chip, XPT2046, på egna stift: T_CLK, T_CS, T_DIN, T_DO och T_IRQ. När du trycker mäter chipet var. T_IRQ går låg medan den trycks. I Sparkbench klickar du på skärmen under en Körning för att röra vid den.

Den används för knappar, grafer och instrumentpaneler i färg.
