## title

Touch-Felder auf einer Tastatur

## summary

Ein MPR121 spürt einen Finger in der Nähe eines von zwölf Feldern, ganz ohne bewegliche Teile. Ein Board listet die Felder auf, die du berührst.

## complete

Deine Touch-Tastatur funktioniert. Der MPR121-Chip spürt die winzige Veränderung an jedem Feld, wenn ein Finger näherkommt. Das Board fragt ihn über I2C, welche Felder berührt werden, gibt die Nummer jedes Feldes aus und lässt die LED leuchten, solange irgendein Feld berührt wird.

## step:add-led

Die **Touch-Tastatur (MPR121)** liegt schon auf der Werkbank und ist mit dem Board verbunden: VCC an **3V3**, SDA an **A4** und SCL an **A5**. Füge eine rote **LED** und einen 220-Ω-Widerstand hinzu, um eine Berührung anzuzeigen. Der Widerstand geht vom Pin **D13** des Boards zum langen Anschluss der LED. Der kurze Anschluss kommt neben den schwarzen Draht.

## step:touch-a-pad

Drücke **Start**. Wähle die Tastatur aus und drücke **Touch-Feld 5**. Das Board gibt aus, dass das Feld berührt wurde, und die LED leuchtet.

## tip:touch-a-pad

Drücke **Start**, wähle dann die Tastatur aus und drücke **Touch-Feld 5**.

## hint:needs-led

Ziehe eine **LED** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:keypad-sda-not-on-a4

Der SDA-Draht der Tastatur muss den Pin **A4** des Boards erreichen. Er ist schon verdrahtet: Verschiebe ihn nicht.

## hint:led-not-on-d13

Widerstand und LED müssen eine Kette vom Pin **D13** des Boards zum schwarzen Draht bilden. Der lange Anschluss der LED zeigt zum Widerstand.

## hint:no-touch

Das Board hat keine Berührung bemerkt. Drücke **Start** und drücke dann **Touch-Feld 5**.

## hint:led-lit

Der LED-Strom stimmt noch nicht.

## hint:no-touch-seen

Die LED ist dunkel. Drücke **Start**, wähle die Tastatur aus und drücke **Touch-Feld 5**.

## deeper:capacitive-touch

Ein Finger nahe einem Feld fügt ihm ein winziges bisschen Kapazität hinzu. Der MPR121 lädt und entlädt jedes Feld viele Male pro Sekunde und bemerkt die Veränderung. Nichts muss heruntergedrückt werden, und das Feld kann hinter einer dünnen Kunststoffschicht sitzen.
