<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRF9540** er en P-kanal-MOSFET. Den virker omvendt af en N-kanal-MOSFET. Den tænder, når dens gate trækkes et godt stykke under dens source. Så den tænder og slukker på belastningens +-side, og det kaldes high-side-switching.

Den kommer i et TO-220-hus med en metalflig. Med skriften mod dig og benene nedad er benene gate, drain og source. Metalfligen er forbundet til drain.

Forbind source til + og belastningen fra drain til stel. En modstand fra gaten til source holder den slukket. Træk gaten ca. 10 V lavere for at tænde den.

Et ben på boardet kan ikke gøre det alene, når forsyningen er højere end boardets egen spænding. Brug en lille N-kanal-MOSFET eller en NPN-transistor til at trække gaten ned.
