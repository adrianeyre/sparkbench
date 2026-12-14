## title

Folgen mit irgendeinem Operationsverstärker

## summary

Viele einzelne Operationsverstärker machen dieselbe Arbeit. Nimm irgendeinen, um die Spannung eines Knopfs zu kopieren und eine LED zum Leuchten zu bringen.

## complete

Dein Folger funktioniert. Der Operationsverstärker kopiert die Spannung des Knopfs an seinen Ausgang, und die LED bezieht ihren Strom vom Operationsverstärker, nicht vom Knopf. Ein 741, ein TL071, ein OP07 oder ein CA3140 würden diese Aufgabe alle erledigen.

## step:add-op-amp

Setze einen einzelnen **Operationsverstärker** ein. Der klassische **741** ist ein guter Anfang. Ein **TL071**, **OP07** oder **CA3140** geht auch. Sein +-Eingang kommt neben das mittlere Beinchen des Knopfs. Dann setze einen **Draht** von seinem Ausgang zu seinem −-Eingang. Das ist die **Rückkopplung**. Drücke **Start**. Der Ausgang kopiert den Knopf: etwa 4,5 V.

## step:add-led

Setze eine **LED** vom 330-Ω-Widerstand zum schwarzen Draht. Ihr langes Beinchen zeigt zum Widerstand. Wähle den Knopf aus und stelle die **Knopfstellung** auf 0,7. Drücke **Start**. Der Ausgang kopiert den Knopf weiterhin, und die LED leuchtet.

## hint:needs-op-amp

Ziehe einen einzelnen Operationsverstärker aus der Schublade **Bauteile**. Ein 741 ist eine gute Wahl.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:no-power

Der +-Versorgungspin des Operationsverstärkers muss sich eine Spalte mit dem roten Draht teilen. Sein −-Versorgungspin geht an den schwarzen Draht.

## hint:input-not-on-knob

Der +-Eingang des Operationsverstärkers muss sich eine Spalte mit dem mittleren Beinchen des Knopfs teilen, dem Schleifer.

## hint:no-feedback

Verbinde den Ausgang des Operationsverstärkers mit einem Draht mit seinem −-Eingang.

## hint:output-wrong

Der Ausgang kopiert den Knopf nicht. Prüfe den Rückkopplungsdraht und ob die **Knopfstellung** in der Mitte steht.

## hint:led-not-on-output

Widerstand und LED müssen eine Kette vom Ausgang des Operationsverstärkers zum schwarzen Draht bilden. Das lange Beinchen der LED zeigt zum Widerstand.

## hint:output-sags

Der Ausgang liegt nicht bei etwa 6,3 V. Stelle die **Knopfstellung** des Knopfs auf 0,7 und prüfe, ob die LED nicht direkt am Knopf hängt.

## hint:led-current

Die LED tut noch nicht, was sie soll.

## hint:led-dim

Die LED ist schwach. Drehe den Knopf auf 0,7 und drücke **Start**.

## deeper:single-chips

Diese Chips haben alle einen Operationsverstärker innen und dieselben Beinchen. Innen unterscheiden sie sich. Der 741 ist der alte Klassiker. TL071 und CA3140 haben einen sehr hohen Eingangswiderstand, deshalb belasten sie den Knopf kaum. Der OP07 ist für winzige Fehler gebaut, deshalb bleibt er genau. Für eine LED und einen Knopf funktioniert jeder davon.
