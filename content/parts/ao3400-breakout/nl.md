<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **AO3400** is een piepkleine N-kanaal-MOSFET. Hij is zo klein dat hij op een breakoutprintje zit, zodat je hem kunt insteken als een groter onderdeel. Zijn headerpinnen zijn gate, source en drain.

Hij gaat al helemaal aan met maar 2,5 V op de gate. Daardoor past hij goed bij 3,3 V-boards zoals een ESP32 of een Pico. Hij kan een paar ampère schakelen.

Sluit de source aan op aarde en zet de belasting tussen de drain en +. Zet een weerstand van 10 kΩ van de gate naar de source.

Houd de gate onder 12 V, anders gaat de dunne gate binnenin kapot.
