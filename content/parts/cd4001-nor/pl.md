<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Układ **CD4001** zawiera cztery bramki NOR. Wyjście bramki NOR jest wysokie tylko wtedy, gdy oba jej wejścia są niskie. Jeśli którekolwiek wejście jest wysokie, wyjście jest niskie.

To układ z 14 wyprowadzeniami: pin 14 idzie do dodatniego zasilania, a pin 7 do masy. Jak cała seria CMOS 4000, działa od 3 V do 15 V, więc bateria 9 V w zupełności wystarczy. Niewykorzystane wejścia podłącz do zasilania albo do masy.

Dwie bramki NOR połączone ze sobą tworzą przerzutnik SR, który pamięta, który przycisk naciśnięto jako ostatni. Używa się go też do prostych oscylatorów.
