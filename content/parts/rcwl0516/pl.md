<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RCWL-0516** to mikrofalowy radarowy czujnik ruchu. Wysyła słaby sygnał radiowy o częstotliwości około 3 GHz i nasłuchuje maleńkiej zmiany częstotliwości, jaką powoduje poruszająca się osoba. Widzi przez cienkie ściany, plastik i drewno, więc można go ukryć w pudełku.

Siedzi na długiej zielonej płytce z pięcioma pinami: 3V3, GND, OUT, VIN i CDS. Zasilaj go z VIN napięciem 4 do 28 V; pin 3V3 oddaje własne 3,3 V płytki dla małego obciążenia. OUT przechodzi w stan wysoki, 3,3 V, gdy zobaczy ruch, i zostaje wysoki jeszcze przez około 2 s po jego ustaniu. Ściągnij CDS do stanu niskiego, by wyłączyć wykrywanie, tak jak robi to w dzień zamontowany tam czujnik światła.

Sięga około 7 m i nie potrafi powiedzieć, jak daleko jest ruch. Nadaje się do ukrytych czujników ruchu, automatycznego oświetlenia i alarmów.
