<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MAX30102** schijnt rood en infrarood licht in een vingertop en meet hoeveel er terugkomt. Elke hartslag duwt wat meer bloed in de vinger, die wat meer licht opneemt, dus de meting zakt mee met je pols.

Hij praat met een board via I2C op adres 0x57 en bewaart zijn metingen in een wachtrij van 32 samples. Een programma vindt de hartslag in de infraroodmetingen en vergelijkt rood met infrarood om de SpO₂ te schatten, hoeveel zuurstof het bloed draagt.

Hij wordt gebruikt in pulsoximeters, hartslagmeters en fitnessgadgets. Een gesimuleerde vinger vervangt nooit een echt medisch apparaat.
