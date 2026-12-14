<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Ekran TFT** pokazuje pełny kolor. Ten ma 1,8 cala i 128 na 160 pikseli.

Rozmawia przez SPI. CS go wybiera, A0 (zwany też DC) mówi, czy to polecenie, czy dane, a RESET go restartuje. Pin LED zapala podświetlenie; bez niego ekran pozostaje ciemny.

Każdy piksel to 16-bitowy kolor zwany RGB565: 5 bitów czerwieni, 6 zieleni i 5 błękitu. Niektóre panele zamieniają czerwony z niebieskim, dlatego biblioteka pyta, jaki kolor zakładki ma Twój ekran.

Używa się go do kolorowych ikon, wskaźników i małych obrazków.
