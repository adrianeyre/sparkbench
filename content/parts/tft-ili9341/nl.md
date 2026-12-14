<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dit **kleurentouchscreen** is 2,4 inch, met 240 bij 320 pixels. Het scherm praat via SPI, net als de kleinere TFT.

Erbovenop zit een doorzichtig aanraakpaneel met een eigen chip, de XPT2046, op eigen pinnen: T_CLK, T_CS, T_DIN, T_DO en T_IRQ. Als je drukt, meet de chip waar. T_IRQ gaat laag zolang er wordt gedrukt. In Sparkbench klik je tijdens het draaien op het scherm om het aan te raken.

Het wordt gebruikt voor knoppen, grafieken en dashboards in kleur.
