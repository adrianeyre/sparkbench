## title

Wähle ein JK-Flipflop

## summary

Wenn J und K auf high liegen, kippt ein JK-Flipflop bei jeder Taktflanke um.

## complete

Jedes Antippen hat die LED umgeschaltet: an, dann aus, dann wieder an. Wenn J und K beide high sind, kippt das JK-Flipflop um. Der 74HCT112 und der 74LS112 enthalten jeweils zwei davon.

## step:add-chip

Ein **Taster** ist bereit, als Takt zu dienen. Setze einen **JK-Flipflop**-Chip über die Lücke in der Mitte, daneben. Jeder geht: ein 74HCT112 oder ein 74LS112.

## step:add-led

Setze einen 330-Ω-**Widerstand** und eine rote **LED** vom Q-Ausgang zur −-Seite. Drücke **Start**. Tippe den Taster einmal an mit **Gedrückt halten**. Die LED leuchtet. Tippe noch einmal, und sie geht aus.

## hint:needs-chip

Ziehe den JK-Flipflop-Chip aus der Schublade **Bauteile** in die Lücke in der Mitte.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:did-not-toggle

Die LED ist aus. Tippe den Taktknopf einmal an und lass los. Dieser Chip kippt, wenn der Takt fällt, also beim Loslassen.

## deeper:toggle

Ein JK-Flipflop hat zwei Steuereingänge. J=1, K=0 setzt Q auf high. J=0, K=1 setzt es auf low. J=1, K=1 lässt es **umkippen**. Dieser Chip reagiert, wenn der Takt von high auf low fällt.
