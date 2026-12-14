<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4060** to licznik z własnym zegarem. Dodaj dwa rezystory i kondensator, a będzie tykał sam.

Daj rezystor od φŌ (pin 10) do punktu połączenia, kondensator od φO (pin 9) do tego samego punktu i większy rezystor od tego punktu do φI (pin 11). Tyka z częstotliwością około 1 ÷ (2,2 × R × C).

Każde wyjście tyka dwa razy wolniej niż poprzednie. Q4 to zegar ÷ 16, a Q14 to ÷ 16 384. Szybkie tykanie zamienia się więc w wolne miganie albo w długi timer.

Stan wysoki na MR zatrzymuje zegar i zeruje licznik. To układ CMOS, który działa od 3 V do 15 V.
