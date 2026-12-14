<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Modul im ESP-01-Stil** ist ein winziges Board, das kaum mehr ist als ein ESP8266-WLAN-Chip, sein Flash-Speicher und eine in Kupfer gedruckte Antenne. Es arbeitet mit 3,3 V und hat nur acht Pins in zwei Reihen: 3.3 V, GND, RST, CH_PD, TX, RX, GPIO 0 und GPIO 2.

Es hat keine USB-Buchse, keinen Spannungsregler und keine eigene Reset-Schaltung. Verbinde CH_PD (Chip-Freigabe) mit 3,3 V, sonst startet es nie, und gib ihm niemals 5 V. Seine blaue LED hängt am Pin TX und leuchtet, wenn dieser Pin auf LOW ist. Zwei so eng stehende Pinreihen passen nicht auf eine Steckplatine, also liegt es auf der Werkbank, und du verdrahtest jeden Pin einzeln.

Nutze es, um einem kleinen Gerät WLAN zu geben: eine Taste an GPIO 0 oder eine LED an GPIO 2, die ans Netzwerk meldet, in C programmiert. In Sparkbench ist das Netzwerk ein simuliertes in deinem Browser.
