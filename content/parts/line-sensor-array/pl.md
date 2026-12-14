<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**5-kanałowa listwa czujników linii** to płytka z pięcioma czujnikami odbiciowymi w rzędzie wzdłuż przedniej krawędzi, wszystkimi patrzącymi w dół. Każdy świeci światłem podczerwonym na podłogę i mierzy, ile wraca, więc robot może poznać, gdzie pod nim jest ciemna linia: po lewej, pośrodku czy po prawej.

Każdy kanał ma dwa wyjścia. Jego wyjście analogowe (A1 do A5) to napięcie, które rośnie nad ciemną powierzchnią i maleje nad jasną. Jego wyjście cyfrowe (D1 do D5) pochodzi z komparatora: jest wysokie nad ciemną linią i niskie nad jasną podłogą, a mała dioda LED kanału świeci, gdy widzi jasną powierzchnię. Niebieski trymer ustawia czułość: kręć w górę, a więcej powierzchni liczy się jako ciemne. Zasilaj ją z 3,3 V albo 5 V; wyjścia wychylają się do napięcia zasilania.

Używa się jej w robotach podążających za linią: odczytaj pięć wyjść cyfrowych, żeby kierować się ku linii, albo wyjścia analogowe, żeby dokładniej znaleźć jej środek.
