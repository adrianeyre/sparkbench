<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC245** sender otte signaler mellem to sider, A og B. Den kaldes en bus-transceiver.

Når DIR er høj, kopierer B0 til B7 A0 til A7. Når DIR er lav, kopierer A B. Hver udgang er stærk, så den kan forstærke svage signaler.

Når OĒ er høj, slipper den begge sider. Så kan andre chips bruge de samme ledninger. Sådan deler mange chips én databus.

Den kører fra 2 V til 6 V og har 20 ben.
