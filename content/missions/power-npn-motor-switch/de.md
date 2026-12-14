## title

Leistungstransistor als Motorschalter

## summary

Ein NPN-Leistungstransistor kann den Strom tragen, den ein Motor braucht. Nimm einen, um einen Motor laufen zu lassen.

## complete

Dein Motor läuft. Ein kleiner Strom durch den Basiswiderstand lässt einen viel größeren Strom durch den Motor fließen. Ein TIP31C, ein TIP41C, ein MJE3055 oder ein BD139 würden diese Aufgabe alle erledigen. Die Diode fängt den Spannungsstoß auf, den der Motor beim Abschalten erzeugt.

## step:add-transistor

Setze einen **NPN-Leistungstransistor** ein. Ein **TIP31C** ist ein guter Anfang. Ein **TIP41C**, **MJE3055** oder **BD139** geht auch. Sein Emitter (E) geht an den schwarzen Draht. Seine Basis (B) geht an den 470-Ω-Widerstand. Sein Kollektor (C) geht an das untere Beinchen des Motors.

## step:add-button

Setze einen **Taster** vom roten Draht zum 470-Ω-Widerstand. Drücke **Start** und halte ihn mit **Gedrückt halten**. Der Motor dreht sich.

## hint:needs-transistor

Ziehe einen NPN-Leistungstransistor aus der Schublade **Bauteile**. Ein TIP31C ist eine gute Wahl.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:emitter-not-to-minus

Der Emitter (E) muss sich eine Spalte mit dem schwarzen Draht teilen, damit er an − liegt.

## hint:base-not-to-resistor

Die Basis (B, das mittlere Beinchen) muss sich eine Spalte mit dem 470-Ω-Widerstand teilen.

## hint:collector-not-to-motor

Der Kollektor (C) muss sich eine Spalte mit dem unteren Beinchen des Motors teilen.

## hint:needs-button

Ziehe einen Taster aus der Schublade **Bauteile**.

## hint:motor-current

Der Motorstrom stimmt noch nicht.

## hint:motor-off

Der Motor läuft nicht. Halte den Taster mit **Gedrückt halten**. Prüfe, ob der Taster den roten Draht mit dem 470-Ω-Widerstand verbindet.

## deeper:tab

Leistungstransistoren haben eine Metallfahne. Sie leitet Wärme ab. Ein Motor kann ein Ampere oder mehr ziehen, und ein kleiner TO-92-Transistor würde durchbrennen. Ein TIP31C trägt 3 A, ein TIP41C 6 A und ein MJE3055 10 A.
