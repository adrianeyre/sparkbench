## title

Ein Detektormodul wählen

## summary

Ein Flammen-, Linien-, IR-Hindernis- oder Reed-Modul zieht seinen OUT-Pin auf Low, wenn es etwas erkennt. Lass damit eine LED leuchten.

## complete

Dein Detektor funktioniert. Das Modul hält OUT auf High, solange es nichts erkennt, also hat die LED keinen Strom. Wenn es etwas erkennt, zieht es OUT auf Low. Dann kann der Strom vom roten Draht durch den Widerstand und die LED in das Modul fließen. Ein Flammensensor-Modul, ein Linienfolger-Sensor, ein IR-Hindernissensor und ein Reedkontakt-Modul arbeiten alle so. Die Gas-, Wärme-, Wasser-, Licht- und Touch-Module arbeiten andersherum.

## step:add-module

Füge ein **Detektormodul** hinzu. Ein **Flammensensor-Modul** ist eine gute Wahl. Ein **Linienfolger-Sensor**, ein **IR-Hindernissensor** oder ein **Reedkontakt-Modul** funktioniert genauso. Sein VCC geht an den roten Draht, sein GND an den schwarzen Draht und sein OUT an das kurze Beinchen der LED. Drücke **Start**. Es erkennt nichts, also bleibt die LED dunkel.

## step:sense-something

Wähle das Modul aus und senke den **Hindernisabstand** auf 10 cm, als wäre eine Flamme nah. Das Modul zieht OUT auf Low und die LED leuchtet.

## tip:sense-something

Wähle das Modul aus und ändere seinen Reiz, während die Schaltung läuft. Bei einem Flammensensor schiebst du den **Hindernisabstand** nach unten.

## hint:needs-module

Ziehe ein **Detektormodul** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:vcc-not-to-plus

VCC des Moduls muss mit dem roten Draht in einer Spalte liegen.

## hint:gnd-not-to-minus

GND des Moduls muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:out-not-to-led

OUT des Moduls muss mit dem kurzen Beinchen der LED in einer Spalte liegen.

## hint:led-dark

Die LED leuchtet, aber das Modul erkennt nichts. Prüfe, dass das kurze Beinchen der LED an OUT liegt und nicht am schwarzen Draht.

## hint:led-lit-early

Die LED leuchtet, aber das Modul erkennt nichts. Prüfe, dass das kurze Beinchen der LED an OUT liegt und nicht am schwarzen Draht.

## hint:led-lit

Der LED-Strom stimmt noch nicht.

## hint:senses-nothing

Die LED ist noch dunkel. Wähle das Modul aus und senke den **Hindernisabstand** auf 10 cm.

## deeper:open-collector-style

Jedes Modul hat einen kleinen Widerstand, der OUT auf High hält, und einen Schalter, der OUT mit Masse verbindet, wenn es etwas erkennt. Die LED sitzt zwischen dem roten Draht und OUT, also leuchtet sie nur, wenn der Schalter OUT nach unten zieht. Die Gas-, Wärme-, Wasser-, Licht- und Touch-Module machen das Gegenteil. Sie halten OUT in Ruhe auf Low und drücken es auf High, wenn sie etwas erkennen. Bei ihnen kommt die LED zwischen OUT und den schwarzen Draht.
