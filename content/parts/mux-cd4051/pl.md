<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4051** to multiplekser analogowy: elektroniczny przełącznik obrotowy o ośmiu pozycjach. Trzy linie adresowe, A, B i C, wybierają jeden z kanałów od 0 do 7 i łączą go z COM. Sygnały przechodzą w obie strony, więc może dzielić jeden analogowy pin między osiem pokręteł lub czujników albo wysyłać jeden sygnał do jednego z ośmiu miejsc.

To szesnastopinowy układ zasilany od 3 do 18 V między VDD i VSS. INH w stanie wysokim wyłącza wszystkie przełączniki. VEE to najniższe napięcie, jakie może osiągnąć sygnał; połącz go z VSS dla sygnałów między 0 V a VDD. Każdy przełącznik ma po włączeniu około stu omów, więc nadaje się do napięć i małych prądów, nie do silników ani jasnych żarówek.

Aby odczytać kanał, ustaw A, B i C na jego numer w zapisie dwójkowym, poczekaj chwilę na przełącznik, a potem odczytaj COM.
