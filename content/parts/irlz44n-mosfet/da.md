<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRLZ44N** er en stor N-kanal-MOSFET til tunge belastninger. Den er en del på logikniveau. Det betyder, at 5 V fra et ben på boardet tænder den helt. Når den er tændt, har den en meget lav modstand, så den kan føre mange ampere og forblive kølig.

Den kommer i et TO-220-hus med en metalflig. Med skriften mod dig og benene nedad er benene gate, drain og source. Metalfligen er forbundet til drain.

Brug den til at tænde og slukke motorer, LED-strips og varmelegemer. Sæt den på den lave side: source til stel og belastningen mellem drain og +. Sæt en 10 kΩ-modstand fra gaten til source og en lille modstand mellem benet på boardet og gaten.

En motor eller en relæspole skal også have en diode over sig til at fange sparket, når den slukker.
