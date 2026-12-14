<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Klawiatura AD** podłącza 5 przycisków do jednego wyprowadzenia analogowego. Za przyciskami jest łańcuch rezystorów, więc każdy przycisk ściąga OUT do swojego napięcia.

Gdy żaden przycisk nie jest wciśnięty, OUT ma napięcie zasilania i analogRead daje 1023. Przycisk 1 ściąga je prawie do 0. Pozostałe przyciski dają około 145, 330, 505 i 740. Program odczytuje OUT i sprawdza, w którym zakresie jest wynik.

Jeśli naciśniesz dwa przyciski naraz, wygrywa ten, który jest bliżej początku łańcucha.

Na Stanowisku naciśnij przycisk podczas Uruchomienia, aby go przytrzymać.
