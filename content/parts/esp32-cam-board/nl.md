<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **ESP32-CAM-achtig board** is een ESP32-wifiboard van 3,3 V met een kleine camera erop. Tijdens het draaien kies je het beeld voor de camera, en je MicroPython-programma leest het met de `camera`-module, bijvoorbeeld om te merken wanneer er iets verandert.

Het heeft een heel felle witte flitsled op GPIO 4 en een sleuf voor een microSD-kaart. De kaartsleuf gebruikt GPIO 2, 4 en 12 tot 15, dus die pinnen zijn bezet als er een kaart in gebruik is. Het heeft geen eigen USB-aansluiting: een echt exemplaar programmeer je via een USB-naar-serieeladapter op zijn pinnen U0T en U0R.

Gebruik het voor cameraprojecten: een lamp aanzetten als er iemand verschijnt, of een bericht versturen via wifi. In Sparkbench is het netwerk nep, binnen je browser.
