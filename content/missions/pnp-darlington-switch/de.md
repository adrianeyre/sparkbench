## title

PNP-Darlington-Schalter

## summary

Ein PNP-Darlington schaltet auf der +-Seite. Zieh seine Basis nach unten, und ein großer Strom fließt.

## complete

Dein Darlington-Schalter funktioniert. Die Basis wird auf high gehalten, also startet die LED aus. Der Taster zieht die Basis nach unten, und die riesige Verstärkung des Darlington lässt etwa 15 mA durch die LED fließen. Ein TIP127 oder der einfache Darlington-PNP würden diesen Job beide erledigen.

## step:add-darlington

Füge einen **PNP-Darlington-Transistor** hinzu. Ein **TIP127** ist ein guter Start. Der einfache **Darlington-PNP** geht auch. Sein Emitter (E) geht an den roten Draht. Seine Basis (B) geht zwischen die beiden 10-kΩ-Widerstände. Sein Kollektor (C) geht an den Widerstand der LED. Drücke **Start**. Die LED bleibt aus.

## step:add-button

Füge einen **Taster** vom unteren 10-kΩ-Widerstand zum schwarzen Draht hinzu. Drücke **Start** und halte ihn mit **Gedrückt halten**. Die Basis wird nach unten gezogen, und die LED leuchtet.

## hint:needs-darlington

Ziehe einen PNP-Darlington-Transistor aus der Schublade **Bauteile**.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:emitter-not-to-plus

Der Emitter (E) eines PNP geht an +. Setze ihn in die Spalte des roten Drahts.

## hint:base-not-to-divider

Die Basis (B) muss mit dem Punkt zwischen den beiden 10-kΩ-Widerständen in einer Spalte liegen.

## hint:collector-not-to-led

Der Kollektor (C) muss mit dem Widerstand der LED in einer Spalte liegen.

## hint:led-on-too-soon

Die LED ist an, bevor der Taster gedrückt ist. Prüfe die Beine: Emitter an +, Basis zwischen den beiden Widerständen.

## hint:needs-button

Ziehe einen Taster aus der Schublade **Bauteile**.

## hint:led-current

Der Strom der LED stimmt noch nicht.

## hint:led-off

Die LED ist aus. Halte den Taster mit **Gedrückt halten**.

## deeper:mirror

Ein PNP-Darlington ist das Spiegelbild eines NPN: Ein TIP127 passt zu einem TIP122. Beide führen bis zu 5 A, und beide brauchen etwa 1,4 V zwischen Emitter und Basis, um einzuschalten.
