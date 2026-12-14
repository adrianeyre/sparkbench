## title

Den PNP-Schalter tauschen

## summary

Ein PNP-Transistor schaltet auf der +-Seite. Viele kleine PNP-Transistoren erledigen dieselbe Aufgabe.

## complete

Dein PNP-Schalter funktioniert. Die Basis beginnt auf High, also ist die LED aus. Der Taster zieht die Basis nach unten, Strom fließt aus der Basis heraus, und die LED leuchtet. Ein BC557, BC558, BC327, 2N2907, 2N4403, S8550 oder 2N5401 könnte diese Aufgabe übernehmen.

## step:add-pnp

Füge einen kleinen **PNP-Transistor** hinzu. Ein **BC557** ist ein guter Anfang. Ein **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** oder **2N5401** geht auch. Sein Emitter (E) geht an den roten Draht. Seine Basis (B) geht zwischen die beiden 10-kΩ-Widerstände. Sein Kollektor (C) geht zum Widerstand der LED. Drücke **Start**. Die LED bleibt aus.

## step:add-button

Füge einen **Taster** vom unteren 10-kΩ-Widerstand zum schwarzen Draht hinzu. Drücke **Start** und halte ihn mit **Gedrückt halten**. Die Basis wird nach unten gezogen, und die LED leuchtet.

## hint:needs-pnp

Ziehe einen kleinen PNP-Transistor aus der Schublade **Bauteile**. Ein BC557 ist eine gute Wahl.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:emitter-not-to-plus

Der Emitter (E) eines PNP geht an +. Setze ihn in die Spalte des roten Drahts.

## hint:base-not-to-divider

Die Basis (B) muss sich eine Spalte mit dem Punkt zwischen den beiden 10-kΩ-Widerständen teilen.

## hint:collector-not-to-led

Der Kollektor (C) muss sich eine Spalte mit dem Widerstand der LED teilen.

## hint:led-on-too-soon

Die LED ist an, bevor der Taster gedrückt wird. Prüfe die Beinchen des PNP: Emitter an +, Basis an die Widerstände.

## hint:needs-button

Ziehe einen Taster aus der Schublade **Bauteile**.

## hint:led-current

Der LED-Strom stimmt noch nicht.

## hint:led-off

Die LED ist aus. Halte den Taster mit **Gedrückt halten**.

## deeper:pairs

Viele PNP-Transistoren haben einen NPN-Partner mit gleicher Größe und Verstärkung. Der BC557 gehört zum BC547, der BC327 zum BC337 und der 2N2907 zum 2N2222. Mit einem Paar kannst du Schaltungen bauen, die schieben und ziehen.
