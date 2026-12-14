<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**JSN-SR04T** to wodoodporny ultradźwiękowy czujnik odległości. Szczelny przetwornik na kablu 2,5 m wysyła serię dźwięku i tym samym przetwornikiem nasłuchuje echa; płytka sterująca mierzy czas. Używa tych samych pinów co HC-SR04: impuls 10 µs na **Trig** rozpoczyna pomiar, a **Echo** jest w stanie wysokim przez cały czas drogi dźwięku tam i z powrotem.

Płytka sterująca ma cztery piny: 5V, Trig, Echo i GND, i działa od 3 V do 5,5 V. Mierzy od około **25 cm do 4,5 m**. Bliżej niż 25 cm przetwornik jeszcze drga po własnej serii, więc nie słyszy echa: to jego martwa strefa.

Nadaje się do poziomu wody w zbiornikach, czujników parkowania w samochodach i robotów na zewnątrz. Na robocie na Arenie mierzy prawdziwą odległość przed nim.
