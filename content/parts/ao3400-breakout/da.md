<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AO3400** er en bitte lille N-kanal-MOSFET. Den er så lille, at den sidder på et lille breakout-print, så du kan sætte den i ligesom en større del. Dens stiftben er gate, source og drain.

Den tænder helt med kun 2,5 V på gaten. Det gør den til et godt match til 3,3 V-boards som en ESP32 eller en Pico. Den kan tænde og slukke for et par ampere.

Forbind source til stel og belastningen mellem drain og +. Sæt en 10 kΩ-modstand fra gaten til source.

Hold gaten under 12 V, ellers går den tynde gate indeni i stykker.
