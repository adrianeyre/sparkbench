<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Enkoder obrotowy** to gałka, która obraca się w kółko bez ogranicznika. Klika przy obracaniu. Każde kliknięcie to jedno **zaskoczenie** (ang. detent).

W środku są dwa styki przełącznika. Gdy obrócisz o jedno kliknięcie, piny CLK i DT przechodzą w stan NISKI i wracają do WYSOKIEGO, jeden tuż przed drugim. To, który zmienia się pierwszy, mówi Programowi, w którą stronę obróciłeś. Nazywa się to sygnałem **kwadraturowym**. Płytka ma rezystory podciągające 10 kΩ na CLK i DT, więc podłącz też + i GND.

Wciśnij gałkę, a pin SW zostanie połączony z GND. SW nie ma podciągnięcia, więc użyj INPUT_PULLUP.

Na Stanowisku przeciągnij gałkę albo przewiń nad nią podczas Uruchomienia, żeby obrócić ją o jedno kliknięcie naraz. Biblioteka Encoder liczy cztery kroki na każde kliknięcie.
