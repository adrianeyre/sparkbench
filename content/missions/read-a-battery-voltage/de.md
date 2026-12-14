## title

Eine Batteriespannung messen

## summary

Ein Spannungssensor-Modul verkleinert die Spannung einer Batterie, damit ein 5-V-Board sie lesen kann. Füge eine Warnung für eine schwache Batterie hinzu.

## complete

Deine Batterieüberwachung funktioniert. Im Modul teilen zwei Widerstände die Batteriespannung durch fünf, also werden aus 9 V am S-Pin 1,8 V, die das Board an A0 lesen kann. Das Programm multipliziert mit fünf, um die echte Spannung auszugeben, und schaltet die LED ein, wenn sie unter 7,5 V fällt.

## step:add-led

Das **Spannungssensor-Modul** sitzt schon auf der Werkbank, verbunden mit der Batterie und dem Pin **A0** des Boards. Füge eine rote **LED** und einen 220-Ω-Widerstand für die Warnung hinzu. Der Widerstand geht vom Pin **D13** des Boards zum langen Bein der LED. Das kurze Bein kommt neben den schwarzen Draht. Drücke **Start**. Die Batterie ist frisch, also bleibt die LED dunkel.

## step:flatten-the-battery

Wähle die Batterie aus und senke ihre **Spannung** auf 6 V, als würde sie leer werden. Das Board gibt die neue Spannung aus und die LED leuchtet.

## tip:flatten-the-battery

Wähle die Batterie aus und senke dann ihre Einstellung **Spannung**, während die Schaltung läuft.

## hint:needs-led

Ziehe eine **LED** aus der Schublade **Bauteile**.

## hint:short-circuit

Die Seiten + und − sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:s-not-on-a0

Der S-Draht des Moduls muss den Pin **A0** des Boards erreichen. Er ist schon angeschlossen: Verschiebe ihn nicht.

## hint:led-not-on-d13

Widerstand und LED müssen eine Kette vom Pin **D13** des Boards zum schwarzen Draht bilden. Das lange Bein der LED zeigt zum Widerstand.

## hint:led-dark

Die LED leuchtet, aber die Batterie ist frisch. Prüfe die Beine der LED.

## hint:led-lit-early

Die LED leuchtet, aber die Batterie ist frisch. Prüfe die Beine der LED.

## hint:no-reading

Das Board hat noch keine Spannung ausgegeben. Drücke **Start** und warte einen Moment.

## hint:led-lit

Der LED-Strom stimmt noch nicht.

## hint:battery-still-good

Die LED ist dunkel. Wähle die Batterie aus und senke ihre **Spannung** unter 7,5 V.

## deeper:divide-by-five

Die beiden Widerstände des Moduls sind 30 kΩ und 7,5 kΩ. Der kleine bekommt ein Fünftel der Spannung. Bis zu 25 V ergeben bis zu 5 V an S, also liest das Modul bis zu 25 V an einem 5-V-Board. Verbinde nie das + einer Batterie direkt mit einem Pin eines Boards.
