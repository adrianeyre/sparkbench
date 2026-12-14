## title

Spiele ein Keyboard

## summary

Ein Keyboardmodul hat acht Tasten. Verbinde einen Taster von + mit einem Tastenpin, und diese Taste spielt ihren Ton.

## complete

Ein Druck auf einen Taster verbindet seinen Tastenpin mit +, und das Modul spielt den Ton. K1 spielt C und K3 spielt E. Ein schwacher Widerstand in jeder Taste hält sie auf 0 V, bis du drückst. Verdrahte alle acht Tasten, und du hast ein kleines Klavier.

## step:add-keyboard

Füge ein **Keyboardmodul** hinzu. Sein VCC-Beinchen geht an den roten Draht und sein GND-Beinchen an den schwarzen Draht. Seine Tastenbeinchen können vorerst jeweils in eigenen Spalten stecken.

## step:add-c-key

Füge einen **Taster** vom roten Draht zum Beinchen **K1** des Keyboards hinzu. Drücke **Start**, wähle dann den Taster aus und nutze **Gedrückt halten**. Das Modul spielt C.

## step:add-e-key

Füge einen zweiten **Taster** vom roten Draht zum Beinchen **K3** hinzu. Drücke **Start** und halte diesen Taster: Das Modul spielt E.

## hint:needs-keyboard

Ziehe ein **Keyboardmodul** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:keyboard-power

Das VCC-Beinchen des Moduls muss sich eine Spalte mit dem roten Draht teilen.

## hint:keyboard-ground

Das GND-Beinchen des Moduls muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:needs-c-button

Ziehe einen **Taster** aus der Schublade **Bauteile**.

## hint:c-key-low

Die Taste K1 ist noch Low. Halte den Taster mit **Gedrückt halten** gedrückt und prüfe, ob er + mit K1 verbindet.

## hint:needs-e-button

Ziehe einen zweiten **Taster** aus der Schublade **Bauteile**.

## hint:e-key-low

Die Taste K3 ist noch Low. Halte den zweiten Taster gedrückt und prüfe, ob er + mit K3 verbindet.

## deeper:eight-keys

Die acht Tasten spielen C, D, E, F, G, A, B und hohes C. Wähle das Modul aus und ändere die **Oktave**, um höher oder tiefer zu spielen. Drückst du zwei Tasten gleichzeitig, spielt das Modul nur einen Ton, wie ein einfacher Synthesizer.
