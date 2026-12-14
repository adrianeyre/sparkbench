## title

NPN-Darlington-Schalter

## summary

Ein Darlington-Transistor enthält zwei Transistoren in einem Gehäuse. Schalte damit eine LED mit einem Taster.

## complete

Dein Darlington-Schalter funktioniert. Zwei Transistoren in einem Gehäuse geben eine riesige Verstärkung, also schaltet ein kleiner Basisstrom die LED. Ein MPSA13, ein TIP122 oder der einfache Darlington NPN würden alle diese Aufgabe erfüllen. Ein Darlington braucht an der Basis etwa 1,4 V und wird nie ganz durchgesteuert.

## step:add-darlington

Füge einen **NPN-Darlington-Transistor** hinzu. Ein **MPSA13** ist ein guter Anfang. Ein **TIP122** oder der einfache **Darlington NPN** geht auch. Sein Emitter (E) geht an den schwarzen Draht. Seine Basis (B) geht an den 10-kΩ-Widerstand. Sein Kollektor (C) geht an das kurze Beinchen der LED.

## step:add-button

Füge einen **Taster** vom roten Draht zum 10-kΩ-Widerstand hinzu. Drücke **Start** und halte ihn mit **Gedrückt halten**. Die LED leuchtet.

## hint:needs-darlington

Ziehe einen NPN-Darlington-Transistor aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:emitter-not-to-minus

Der Emitter (E) muss mit dem schwarzen Draht in einer Spalte liegen, damit er mit − verbunden ist.

## hint:base-not-to-resistor

Die Basis (B, das mittlere Beinchen) muss mit dem 10-kΩ-Widerstand in einer Spalte liegen.

## hint:collector-not-to-led

Der Kollektor (C) muss mit dem kurzen Beinchen der LED in einer Spalte liegen.

## hint:needs-button

Ziehe einen Taster aus der Schublade **Bauteile**.

## hint:led-current

Der LED-Strom stimmt noch nicht.

## hint:led-off

Die LED ist aus. Halte den Taster mit **Gedrückt halten**. Prüfe, dass der Taster den roten Draht mit dem 10-kΩ-Widerstand verbindet.

## deeper:gain

Ein Darlington hat eine Verstärkung von Tausenden, also kann er eine große Last mit einem winzigen Strom schalten. Der Preis ist Spannung: zwei Basis-Emitter-Spannungen, etwa 1,4 V. Der TIP122 hat außerdem kleine Widerstände im Inneren, also braucht er mehr Basisstrom als ein MPSA13. Deshalb nutzt diese Mission 10 kΩ und nicht 1 MΩ. Der TIP122 kann 5 A tragen.
