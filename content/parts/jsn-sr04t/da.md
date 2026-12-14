<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**JSN-SR04T** er en vandtæt ultralydsafstandssensor. En forseglet transducer på et kabel på 2,5 m sender et lydstød og lytter efter ekkoet med den samme transducer; et styreprint tager tid på det. Den bruger de samme ben som HC-SR04: en puls på 10 µs på **Trig** starter en måling, og **Echo** forbliver høj, mens lyden er frem og tilbage.

Styreprintet har fire ben: 5V, Trig, Echo og GND og kører på 3 V til 5,5 V. Den måler fra ca. **25 cm til 4,5 m**. Tættere på end 25 cm ringer transduceren stadig efter sit eget lydstød, så den kan ikke høre ekkoet: det er dens blinde zone.

Den passer til niveauet i vandtanke, parkeringssensorer til biler og udendørs robotter. På en robot i Arena måler den den virkelige afstand fremad.
