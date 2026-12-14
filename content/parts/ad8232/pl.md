<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Monitor serca AD8232** to mała czerwona płytka, która mierzy elektryczny sygnał serca, czyli EKG (elektrokardiogram). Trzy przylepne elektrody na skórze, podłączone do gniazda 3,5 mm, odbierają kilka tysięcznych części wolta. Układ AD8232 wzmacnia je i filtruje, a na pinie OUTPUT powstaje wykres.

Wykres pokazuje kształt każdego uderzenia: małą falę P, wysoki, ostry szczyt R i zaokrągloną falę T. Odczytuj OUTPUT przez analogRead kilkaset razy na sekundę albo oglądaj go w Serial Plotterze. LO+ i LO− przechodzą w stan wysoki, gdy elektroda odpadnie, więc Program odróżni luźną elektrodę od płaskiej linii. Ściągnięcie SDN w stan niski usypia układ. Pracuje na 3,3 V.

Służy tylko do nauki, nie do celów medycznych.
