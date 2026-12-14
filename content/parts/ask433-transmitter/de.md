<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **433-MHz-Sender** ist die sendende Hälfte der billigsten Funkverbindung, die es gibt. Solange sein Pin DATA auf HIGH ist, sendet er einen Funkträger auf 433 MHz; solange DATA auf LOW ist, ist er still. Den Träger so ein- und auszuschalten nennt man Amplitudenumtastung (ASK) oder On-Off-Keying.

Er ist eine kleine quadratische grüne Platine mit drei Pins: DATA, VCC und GND. VCC nimmt 3 bis 12 V, und mehr Volt senden weiter. Sein rundes Metallgehäuse ist der SAW-Resonator, der die Frequenz festlegt. Ein 17 cm langer Draht, an das ANT-Pad gelötet (ein Viertel der Wellenlänge), macht die Reichweite viel größer.

Allein schaltet er nur einen Träger, also nutzt ein Board die RadioHead-Bibliothek (`RH_ASK`), um eine Nachricht in eine Folge von Impulsen mit Startmuster und Prüfsumme zu verwandeln. Ein 433-MHz-Empfänger auf derselben Frequenz hört sie. Dieselben Module gibt es auch für 315 MHz; ein 315-MHz-Paar kann ein 433-MHz-Paar nicht hören. Sie passen zu Funk-Türklingeln, Fernschaltern und einfachen Sensor-Funkbaken.
