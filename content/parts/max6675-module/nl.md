<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MAX6675** leest een **K-type thermokoppel**: twee verschillende metalen die aan de punt aan elkaar gelast zijn en een piepkleine spanning maken, ongeveer 41 µV per graad. De chip versterkt die, corrigeert voor de temperatuur van zijn eigen aansluitingen en zet hem om in een getal van **0 tot 1023,75 °C** in kwartgraden.

Hij kan alleen zenden, via SPI: het bord trekt **CS** laag en klokt 16 bit uit **SO** met **SCK**. Bit 2 wordt gezet als het thermokoppel open, losgekoppeld of kapot is, en de bibliotheek leest dan NaN. Elke 0,22 s is een nieuwe meting klaar.

Thermokoppels meten waar andere sensoren smelten: ovens, pottenbakkersovens, rookkasten, soldeerbouten en 3D-printernozzles.
