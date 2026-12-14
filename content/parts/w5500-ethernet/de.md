<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **W5500-Modul** gibt einem Board kabelgebundenes **Ethernet**. Der W5500-Chip erledigt die schwierige Netzwerkarbeit selbst; das Board spricht mit ihm über **SPI** (SCK, MOSI, MISO und die Chipauswahl **SCS**), also braucht jedes Modul am Bus seinen eigenen CS-Pin. Hier verbindet sein Kabel es mit dem **Spielnetz**, wo ein Programm nach einer Adresse fragen und Webanfragen senden kann, die deinen Browser nie verlassen.

Der Chip läuft mit **3,3 V**: Versorge ihn über den **3.3V**-Pin oder über **5V**, das sein eigener Spannungsregler herunterbringt. Lege nie 5 V an den 3.3V-Pin. Seine Signal-Pins kommen gut mit einem 5-V-Board zurecht. Er braucht etwa 100 mA, mehr als viele Bauteile.

Mit dem Stimulus **Ethernet-Kabel eingesteckt** ziehst du das Kabel heraus: Die Verbindung bricht ab, und Anfragen schlagen fehl. Es passt zu Wetterstationen, Datenloggern und Haussteuerungen, die an einem Router hängen.
