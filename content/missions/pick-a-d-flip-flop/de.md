## title

Wähle ein D-Flipflop

## summary

Ein D-Flipflop kopiert einen Schalter nur, wenn du die Takttaste drückst, und merkt sich ihn dann.

## complete

Das D-Flipflop hat ein Bit gespeichert. Der Schalter sagte, was gespeichert wird, und die Takttaste sagte, wann. Der 74HCT74 und der 74LS74 haben je zwei davon.

## step:add-chip

Ein **Kippschalter** (an) und ein **Taster** sind bereit. Füge einen **D-Flipflop**-Chip über die mittlere Lücke daneben hinzu. Jeder geht: ein 74HCT74 oder ein 74LS74, oder der 74HC74.

## step:add-led

Füge einen 330-Ω-**Widerstand** und eine grüne **LED** vom Q-Ausgang zur −-Seite hinzu. Drücke **Start**. Tippe den Taster mit **Gedrückt halten** an und lass los. Die LED leuchtet und bleibt an.

## hint:needs-chip

Ziehe den D-Flipflop-Chip aus der Schublade **Bauteile** in die mittlere Lücke.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:bit-not-stored

Die LED ist aus. Ist der Datenschalter an? Tippe die Takttaste einmal an und lass los.

## deeper:edge

Ein D-Flipflop kopiert D nur in dem Moment nach Q, in dem der Takt steigt. Zu allen anderen Zeiten ignoriert es D. So behält es ein Bit.
