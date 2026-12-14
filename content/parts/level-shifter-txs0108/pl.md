<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Konwerter poziomów TXS0108** łączy dwa napięcia logiczne na ośmiu liniach naraz, w obu kierunkach, bez pinu kierunku. Strona A pracuje na niższym napięciu, od 1,2 do 3,6 V na VA; strona B na wyższym, od 1,65 do 5,5 V na VB. Stan wysoki na A1 wychodzi jako stan wysoki o napięciu VB na B1, a stan wysoki 5 V na B1 wychodzi na A1 z napięciem nie większym niż VA.

Siedzi na małej płytce z dwoma rzędami: VA, A1 do A8 i OE w jednym, VB, B1 do B8 i GND w drugim. OE musi być w stanie wysokim (połącz go z VA), by kanały działały; w niskim obie strony są wolne. VA musi być zawsze niższym zasilaniem.

Każdy kanał przepuszcza sygnały przez przełącznik ze słabymi rezystorami podciągającymi, więc nadaje się do wejść logicznych, na przykład wyjścia czujnika 5 V do płytki 3,3 V, ale nie do diod LED ani innych obciążeń wymagających prądu.
