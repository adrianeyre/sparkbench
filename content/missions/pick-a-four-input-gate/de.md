## title

Wähle ein Gatter mit vier Eingängen

## summary

Ein UND mit vier Eingängen lässt eine LED nur leuchten, wenn alle vier Schalter an sind.

## complete

Das 4-fach-UND braucht alle vier Schalter an. Gatter mit vier Eingängen gibt es als UND, NAND, ODER und NOR, in der 74HC- und der CD4000-Serie.

## step:add-chip

Ein **DIP-Schalter** mit vier Schaltern ist bereit, alle an. Füge einen Gatter-Chip mit vier Eingängen über den Mittelspalt hinzu. Diese Mission nutzt das UND-Gatter, den 74HC21. Der CD4082 ist dasselbe Gatter in der 4000er-Serie.

## step:add-led

Füge einen 330-Ω-**Widerstand** und eine grüne **LED** vom Ausgang des Chips zur −-Seite hinzu. Drücke **Start**. Alle vier Eingänge sind High, also leuchtet die LED.

## hint:needs-gate

Ziehe den Gatter-Chip mit 4 Eingängen aus der Schublade **Bauteile** in den Mittelspalt.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:led-off-when-it-should-be-on

Die LED ist aus. Prüfe, ob alle vier Schalter an sind und ob der Chip das UND-Gatter ist (74HC21).

## deeper:unused

Ein Gatter mit 4 Eingängen hat keine freien Eingänge: Alle vier müssen gesetzt sein. Bei einem echten Chip kann ein offen gelassener Eingang Störungen auffangen. Halte immer jeden Eingang auf High oder Low.
