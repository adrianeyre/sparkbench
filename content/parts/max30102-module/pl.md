<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX30102** świeci czerwonym i podczerwonym światłem w czubek palca i mierzy, ile wraca. Każde uderzenie serca wpycha do palca trochę więcej krwi, która pochłania trochę więcej światła, więc odczyt spada w rytmie pulsu.

Rozmawia z płytką przez I2C pod adresem 0x57 i trzyma odczyty w kolejce 32 próbek. Program znajduje bicie serca w odczytach podczerwieni i porównuje czerwień z podczerwienią, żeby oszacować SpO₂, czyli ile tlenu niesie krew.

Używa się go w pulsoksymetrach, pulsometrach i gadżetach fitness. Symulowany palec nigdy nie zastąpi prawdziwego urządzenia medycznego.
