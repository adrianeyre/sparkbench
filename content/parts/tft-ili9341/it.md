<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Questo **touchscreen a colori** è da 2,4 pollici, con 240 per 320 pixel. Lo schermo comunica via SPI, come il TFT più piccolo.

Sopra c'è un pannello tattile trasparente con il suo chip, lo XPT2046, sui suoi pin: T_CLK, T_CS, T_DIN, T_DO e T_IRQ. Quando premi, il chip misura dove. T_IRQ va basso finché è premuto. In Sparkbench, clicca sullo schermo durante un'esecuzione per toccarlo.

Si usa per pulsanti, grafici e cruscotti a colori.
