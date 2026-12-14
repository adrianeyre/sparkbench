<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **ADS1115** is een analoog-digitaalomzetter met resultaten van 16 bit. Hij meet een van zijn vier ingangen, **A0** tot **A3**, ten opzichte van massa, of één ingang ten opzichte van een andere, en stuurt het resultaat via I2C naar een bord.

Een versterkingsinstelling kiest het meetbereik, van ±6,144 V tot ±0,256 V, zodat kleine spanningen nauwkeurig te meten zijn. Een ingang kan nooit boven de voeding of onder massa komen, welke versterking je ook kiest. Hij converteert 8 tot 860 keer per seconde: hoe langzamer, hoe minder ruis.

**ADDR** stelt het adres in: open of naar GND geeft 0x48, naar VDD 0x49, naar SDA 0x4A en naar SCL 0x4B. **ALRT** kan aangeven wanneer een meting klaar is of een grens overschrijdt. De module heeft eigen pull-ups op SDA en SCL. Hij werkt op 2 V tot 5,5 V.

Hij wordt gebruikt voor nauwkeurige metingen van sensoren, batterijen en bruggen, en om analoge ingangen te geven aan borden die er geen hebben.
