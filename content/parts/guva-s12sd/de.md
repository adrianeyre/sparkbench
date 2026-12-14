<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **GUVA-S12SD** ist ein Sensor für ultraviolettes Licht. Seine Fotodiode besteht aus Galliumnitrid, das nur auf UV-A- und UV-B-Licht (etwa 240 bis 370 nm) reagiert, also lässt er sich von normalen Lampen und sichtbarem Sonnenlicht nicht täuschen. Ein Operationsverstärker auf der Platine macht aus seinem winzigen Strom eine Spannung.

Die Platine hat drei Pins: GND, VCC und OUT. Sie läuft mit 2,5 V bis 5 V. OUT liefert etwa **0,1 V für jede Stufe des UV-Index**, also bedeutet ein Messwert von 0,5 V UV-Index 5. Ein Board liest ihn mit `analogRead`; du musst keine Bibliothek lernen.

Er passt zu UV-Index-Messern, Sonnencreme-Erinnerungen und Wetterstationen.
