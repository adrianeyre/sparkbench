<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Platine im ESP32-CAM-Stil** ist ein 3,3-V-ESP32-WLAN-Board mit einer kleinen Kamera obendrauf. Während eines Starts wählst du das Bild vor der Kamera aus, und dein MicroPython-Programm liest es mit dem Modul `camera`, zum Beispiel um zu bemerken, wenn sich etwas ändert.

Sie hat eine sehr helle weiße Blitz-LED an GPIO 4 und einen microSD-Kartensteckplatz. Der Kartensteckplatz nutzt GPIO 2, 4 und 12 bis 15, also sind diese Pins belegt, wenn eine Karte benutzt wird. Sie hat keine eigene USB-Buchse: Eine echte wird über einen USB-Seriell-Adapter an ihren Pins U0T und U0R programmiert.

Nutze sie für Kamera-Projekte: ein Licht einschalten, wenn jemand auftaucht, oder eine Nachricht über WLAN senden. In Sparkbench ist das Netzwerk ein simuliertes in deinem Browser.
