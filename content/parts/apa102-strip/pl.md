<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Taśma LED APA102** to rząd kolorowych diod LED, każda z własnym maleńkim układem. W odróżnieniu od taśmy typu WS2812B ma dwa przewody wejściowe: **CI**, zegar, i **DI**, dane. To czyni ją SPI: każdy bit jest odczytywany przy tyknięciu zegara, więc czasy nie muszą być dokładne, a diody można odświeżać bardzo szybko.

Ramka zaczyna się od 32 bitów zerowych. Potem każda dioda bierze 32 bity: jasność od 0 do 31, a potem niebieski, zielony i czerwony. Pierwsza dioda zatrzymuje pierwszą ramkę i przekazuje resztę dalej.

Długie taśmy pobierają dużo prądu, więc daj im osobne zasilanie 5 V i połącz jego masę z masą płytki.

Używa się jej do szybkich efektów świetlnych i wyświetlaczy POV (opartych na bezwładności oka).
