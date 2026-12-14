<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ten **czujnik prędkości** to optyczny czujnik szczelinowy z tarczą enkodera o 20 szczelinach. Dioda podczerwieni świeci przez szczelinę na fototranzystor, a komparator LM393 zamienia to w czysty sygnał cyfrowy. Gdy tarcza się kręci, **OUT** jest w stanie wysokim, gdy łopatka zasłania światło, i w niskim, gdy szczelina je przepuszcza.

Płytka ma trzy piny: VCC, GND i OUT, i działa od 4,5 V do 5,5 V. Tarcza daje **20 impulsów na obrót**, więc płytka, która je liczy (najlepiej przerwaniem), oblicza prędkość: impulsy w jednej sekundzie ÷ 20 × 60 dają obroty na minutę.

Nadaje się do mierzenia prędkości kół i przejechanej drogi robota, prędkości wentylatora i obrotomierzy.
