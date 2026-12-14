<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC138** to dekoder 3 na 8. Ma trzy wejścia adresowe, A0 do A2, i osiem wyjść, Ȳ0 do Ȳ7.

Adres to liczba od 0 do 7. Wyjście o tym numerze przechodzi w stan niski, a wszystkie inne zostają w wysokim. Dzięki temu trzy piny mogą wybrać jedną z ośmiu rzeczy.

Działa tylko wtedy, gdy Ē1 i Ē2 są w stanie niskim, a E3 w wysokim. W przeciwnym razie każde wyjście jest w stanie wysokim.

Dioda LED od + przez rezystor do wyjścia świeci, gdy to wyjście jest wybrane. Działa od 2 V do 6 V.
