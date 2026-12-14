## title

Wähle einen Bewegungssensor

## summary

Ein PIR oder ein Mini-PIR setzt seinen Ausgang auf high, wenn sich in der Nähe etwas Warmes bewegt. Lass damit eine LED leuchten.

## complete

Dein Bewegungslicht funktioniert. Wenn sich nichts bewegt, bleibt der OUT-Pin des Moduls low. Kommt jemand in Reichweite, geht OUT auf high und die LED leuchtet. Ein PIR spürt Körperwärme, die sich bewegt.

## step:add-module

Füge ein **Bewegungssensor**-Modul hinzu. Der **PIR-Bewegungsmelder** oder der **Mini-PIR-Sensor** geht. Sein VCC kommt an den roten Draht, sein GND an den schwarzen Draht und sein OUT an den 330-Ω-Widerstand. Drücke **Start**. Niemand ist in der Nähe, also bleibt die LED dunkel.

## step:someone-comes

Wähle das Modul aus und senke den **Hindernisabstand** auf 100 cm, als käme jemand näher. Die LED leuchtet.

## tip:someone-comes

Wähle das Modul aus und schiebe dann den **Hindernisabstand** herunter, während die Schaltung läuft.

## hint:needs-module

Ziehe ein **Bewegungssensor**-Modul aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:vcc-not-to-plus

VCC des Moduls muss sich eine Spalte mit dem roten Draht teilen.

## hint:gnd-not-to-minus

GND des Moduls muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:out-not-to-led

OUT des Moduls muss sich eine Spalte mit dem 330-Ω-Widerstand teilen.

## hint:led-dark

Die LED leuchtet, aber niemand ist in der Nähe. Prüfe, dass OUT nicht mit dem roten Draht verbunden ist.

## hint:led-lit-early

Die LED leuchtet, aber niemand ist in der Nähe. Prüfe, dass OUT nicht mit dem roten Draht verbunden ist.

## hint:led-lit

Der LED-Strom stimmt noch nicht.

## hint:nobody-near

Die LED ist noch dunkel. Wähle das Modul aus und senke den **Hindernisabstand** auf 100 cm.

## deeper:three-kinds

Ein PIR-Sensor (passives Infrarot) wartet auf einen warmen Körper, der sich durch sein Blickfeld bewegt. Der Mini-PIR macht dasselbe in einem kleineren Gehäuse. Das Radarmodul RCWL-0516 ist anders: Es sendet Radiowellen aus und lauscht auf Bewegung in dem, was zurückprallt. So sieht es durch dünne Wände und Plastik, was ein PIR nicht kann.
