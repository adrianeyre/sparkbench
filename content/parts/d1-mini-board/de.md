<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Platine im D1-mini-Stil** ist ein kleines ESP8266-WLAN-Board, etwa so groß wie eine Briefmarke. Der WLAN-Chip und sein Flash-Speicher sitzen unter einer Metallkappe direkt auf der Platine. Sie arbeitet mit 3,3 V, hat die Pins D0 bis D8, einen Analogeingang (A0) und 5-V- und 3,3-V-Pins für den Rest deiner Schaltung.

Ihre blaue LED hängt an D4 und leuchtet, wenn dieser Pin auf LOW ist. Du programmierst sie in C oder MicroPython. Um eine Batterie zu schonen, kann sie in den Tiefschlaf gehen, aber sie wacht nur wieder auf, wenn du D0 mit RST verbindest: Wenn der Schlaf endet, schickt D0 einen LOW-Impuls und setzt das Board zurück.

Nutze sie für WLAN-Sensoren, die aufwachen, einen Messwert senden und wieder einschlafen. In Sparkbench ist das Netzwerk ein simuliertes in deinem Browser.
