<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AO3400** är en pytteliten N-kanals MOSFET. Den är så liten att den sitter på ett litet breakout-kort, så att du kan sätta i den som en större komponent. Dess stiftlist har gate, source och drain.

Den slår på helt med bara 2,5 V på gaten. Det gör den till ett bra val för 3,3 V-kort som en ESP32 eller en Pico. Den kan koppla några ampere.

Koppla sourcen till jord och lasten mellan drain och +. Sätt ett motstånd på 10 kΩ från gaten till sourcen.

Håll gaten under 12 V, annars går den tunna gaten inuti sönder.
