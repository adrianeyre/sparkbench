<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Board im Pi-Zero-Stil** ist ein winziger Einplatinencomputer: ein ganzer Computer mit WLAN auf einer Platine so groß wie ein Kaugummistreifen. Er hat dieselbe 40-polige Stiftleiste wie das Board im Pi-Stil, mit 3,3-V-GPIO-Pins, die nach ihren BCM-Nummern benannt sind.

Er führt nach einem kurzen Start ein Python-Programm aus, etwas langsamer als auf dem größeren Board im Pi-Stil. Steuere LEDs, Taster und Motoren mit `gpiozero` und erreiche das Netzwerk mit `requests`. Er hat keine analogen Eingänge, und an seine Pins dürfen niemals 5 V kommen.

Er liegt auf der Werkbank neben der Steckplatine. In Sparkbench ist das Netzwerk nur gespielt, in deinem Browser.
