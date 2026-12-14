<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**433 MHz-senderen** er den sendende halvdel af den billigste radioforbindelse, der findes. Mens dens DATA-ben er HIGH, sender den en radiobærebølge på 433 MHz; mens DATA er LOW, er den stille. At tænde og slukke bærebølgen sådan kaldes amplitude-shift keying (ASK) eller on-off keying.

Det er et lille firkantet grønt print med tre ben: DATA, VCC og GND. VCC tager 3 til 12 V, og flere volt sender længere. Dens runde metaldåse er SAW-resonatoren, der fastlægger frekvensen. En ledning på 17 cm loddet på ANT-puden (en fjerdedel af bølgelængden) gør rækkevidden meget længere.

Alene tænder og slukker den kun en bærebølge, så et board bruger RadioHead-biblioteket (`RH_ASK`) til at gøre en besked til en byge af pulser med et startmønster og en kontrolsum. En 433 MHz-modtager på samme frekvens hører den. De samme moduler findes også til 315 MHz; et 315 MHz-par kan ikke høre et 433 MHz-par. De passer til trådløse dørklokker, fjernstyrede kontakter og simple sensorfyr.
