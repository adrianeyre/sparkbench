## title

Leistungs-PNP für Lichter auf der Plusseite

## summary

Ein PNP-Leistungstransistor schaltet Lasten von der +-Seite. Nimm einen, um zwei LEDs gleichzeitig leuchten zu lassen.

## complete

Deine Lichter funktionieren. Die Basis wird auf High gehalten, also starten sie aus. Der Taster zieht die Basis nach unten, und der PNP-Leistungstransistor lässt Strom von + zu beiden LEDs fließen. Ein TIP32C, ein TIP42C oder ein BD140 würden diese Aufgabe alle erledigen.

## step:add-pnp

Setze einen **PNP-Leistungstransistor** ein. Ein **TIP32C** ist ein guter Anfang. Ein **TIP42C** oder **BD140** geht auch. Sein Emitter (E) geht an den roten Draht. Seine Basis (B) geht zwischen die beiden 4,7-kΩ-Widerstände. Sein Kollektor (C) geht dorthin, wo die beiden 470-Ω-Widerstände zusammentreffen. Drücke **Start**. Die LEDs bleiben aus.

## step:add-button

Setze einen **Taster** vom unteren 4,7-kΩ-Widerstand zum schwarzen Draht. Drücke **Start** und halte ihn mit **Gedrückt halten**. Beide LEDs leuchten.

## hint:needs-pnp

Ziehe einen PNP-Leistungstransistor aus der Schublade **Bauteile**. Ein TIP32C ist eine gute Wahl.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:emitter-not-to-plus

Der Emitter (E) eines PNP geht an +. Setze ihn in die Spalte des roten Drahts.

## hint:base-not-to-divider

Die Basis (B) muss sich eine Spalte mit dem Punkt zwischen den beiden 4,7-kΩ-Widerständen teilen.

## hint:collector-not-to-leds

Der Kollektor (C) muss sich eine Spalte mit den 470-Ω-Widerständen der LEDs teilen.

## hint:led-on-too-soon

Die LEDs sind an, bevor der Taster gedrückt wird. Prüfe die Beinchen: Emitter an +, Basis an die Widerstände.

## hint:needs-button

Ziehe einen Taster aus der Schublade **Bauteile**.

## hint:led-current

Der LED-Strom stimmt noch nicht.

## hint:led-off

Die LEDs sind aus. Halte den Taster mit **Gedrückt halten**.

## deeper:complementary

Ein NPN- und ein PNP-Leistungstransistor sind ein **komplementäres Paar**: der TIP31C und der TIP32C, der TIP41C und der TIP42C, der BD139 und der BD140. Der eine schaltet auf der −-Seite und der andere auf der +-Seite. Setzt man sie zusammen, kann ein Stromkreis Strom hinausschieben und zurückziehen.
