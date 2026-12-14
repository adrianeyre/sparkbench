## title

Ein Soundmodul auslösen

## summary

Manche Module warten auf einen Auslöser. Ein Tastendruck lässt ein Soundeffektmodul oder eine Trommel einmal spielen.

## complete

Das Modul spielt einmal, wenn du den Taster drückst. Solange der Taster oben ist, hält ein schwacher Widerstand im Modul TRIG auf 0 V. Drückst du den Taster, wird TRIG mit + verbunden und geht auf high, und das Modul startet seinen Sound. Ein Türgong, eine Trommel, ein Bassdrum-Pad oder ein Laser-Modul funktionieren alle gleich.

## step:add-module

Füge ein **ausgelöstes Soundmodul** hinzu. Ein **Soundeffektmodul** ist ein guter Start. Ein **Türgong**, ein **Trommelmodul**, ein **Bassdrum-Pad** oder ein **Laserklang-Modul** geht auch. Sein VCC-Bein geht an den roten Draht und sein GND-Bein an den schwarzen Draht. Lass sein TRIG-Bein vorerst in einer eigenen Spalte.

## step:add-button

Füge einen **Taster** vom roten Draht zum TRIG-Bein des Moduls hinzu. Drücke **Start**, wähle dann den Taster aus und nutze **Gedrückt halten**.

## hint:needs-module

Ziehe ein **ausgelöstes Soundmodul** aus der Schublade **Bauteile**.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:module-power

Das VCC-Bein des Moduls muss mit dem roten Draht in einer Spalte liegen.

## hint:module-ground

Das GND-Bein des Moduls muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:needs-button

Ziehe einen **Taster** aus der Schublade **Bauteile**.

## hint:trigger-low

Der Auslöser ist noch low. Halte den Taster mit **Gedrückt halten** gedrückt und prüfe, ob er + mit dem TRIG-Bein verbindet.

## deeper:edge-trigger

Diese Module starten mit der steigenden Flanke, in dem Moment, in dem TRIG von low auf high geht. Dann spielen sie bis zum Ende, auch wenn du sofort loslässt. Der schwache Widerstand im Inneren hält TRIG auf 0 V, damit der Eingang nie schwebt und das Modul nie von allein spielt.
