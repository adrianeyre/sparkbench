<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **IRLZ44N** ist ein großer N-Kanal-MOSFET für schwere Lasten. Er ist ein Logic-Level-Bauteil. Das heißt, 5 V von einem Board-Pin schalten ihn ganz ein. Eingeschaltet hat er einen sehr kleinen Widerstand, er kann also viele Ampere tragen und bleibt kühl.

Er steckt in einem TO-220-Gehäuse mit einer Metalllasche. Mit der Schrift zu dir und den Beinchen nach unten sind die Beinchen Gate, Drain und Source. Die Metalllasche ist mit dem Drain verbunden.

Nutze ihn, um Motoren, LED-Streifen und Heizungen zu schalten. Setze ihn auf die Low-Side: Source an Masse und die Last zwischen Drain und +. Setze einen 10-kΩ-Widerstand vom Gate zur Source und einen kleinen Widerstand zwischen Board-Pin und Gate.

Ein Motor oder eine Relaisspule braucht außerdem eine Diode darüber, die den Spannungsstoß beim Ausschalten abfängt.
