## title

Einen Hubmagneten mit einem Chip betätigen

## summary

Ein ULN2803 enthält acht Transistorschalter und die Dioden zu ihrem Schutz. Ein Eingang zieht einen 12-V-Hubmagneten an.

## complete

Du hast den Taster gehalten, und der Hubmagnet hat angezogen. Der ULN2803 ist ein Array aus acht Darlington-Schaltern. Jeder kann eine große Last nach − ziehen. Sein COM-Pin verbindet eingebaute Dioden mit +, also wird die Spannungsspitze des Hubmagneten beim Ausschalten abgefangen. Du brauchtest keine zusätzliche Diode.

## step:add-driver

Füge einen **ULN2803-Treiberchip** hinzu. Setze ihn über den Mittelspalt. Sein Pin 1 geht an den 10-kΩ-Widerstand. Sein Pin 9 geht an den schwarzen Draht. Sein COM-Pin, Pin 10, geht an den roten Draht.

## step:add-solenoid

Füge einen **Hubmagneten** hinzu. Ein **12-V**-Magnet passt zu dieser Versorgung. Ein Beinchen geht an den roten Draht. Das andere geht an Pin 18 des Chips. Drücke **Start**, wähle den Taster aus und nutze **Gedrückt halten**: Der Hubmagnet zieht an.

## hint:needs-driver

Ziehe einen **ULN2803-Treiber** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:input-not-on-resistor

Pin 1 muss mit dem 10-kΩ-Widerstand in einer Spalte liegen.

## hint:ground-not-low

Pin 9 muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:com-not-high

Pin 10 (COM) muss mit dem roten Draht in einer Spalte liegen.

## hint:needs-solenoid

Ziehe einen **Hubmagneten** aus der Schublade **Bauteile**.

## hint:solenoid-not-to-plus

Ein Beinchen des Hubmagneten muss mit dem roten Draht in einer Spalte liegen.

## hint:solenoid-not-on-chip

Das andere Beinchen des Hubmagneten muss mit Pin 18 des Chips in einer Spalte liegen.

## hint:solenoid-current

Der Hubmagnet bekommt noch nicht den richtigen Strom.

## hint:solenoid-off

Der Hubmagnet bleibt still. Wähle den Taster aus und nutze **Gedrückt halten**. Prüfe, dass Pin 9 und Pin 10 des Chips verdrahtet sind.

## deeper:arrays-of-switches

Der ULN2003 enthält sieben dieser Schalter, der ULN2803 acht. Nimm einen für eine große Last oder alle für eine Reihe von Lasten: Relais, Lampen oder die Spulen eines Schrittmotors. Jeder Ausgang kann etwa 500 mA aufnehmen.
