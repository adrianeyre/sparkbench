<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Okrągły ekran TFT** pokazuje pełne kolory w kole o średnicy 1,28 cala. Jego pamięć nadal trzyma kwadratowy obraz 240 na 240 pikseli, ale widać tylko koło pośrodku: wszystko, co narysujesz w rogach, wypada poza szybkę.

Rozmawia przez SPI na SCL (zegar) i SDA (dane). CS go wybiera, DC mówi, czy to polecenie, czy dane, a RST uruchamia go od nowa. BL wyłącza podświetlenie, gdy jest ściągnięty w stan niski.

Rysuj okrągłe rzeczy ze środkiem w pikselu (120, 120): tarcze, wskaźniki i wskazówki zegara pasują idealnie.

Używa się go do tarcz, wskaźników i tarcz smartwatchy.
