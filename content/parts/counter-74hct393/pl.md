<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Licznik binarny 74HCT393** zawiera dwa osobne liczniki 4-bitowe. Każdy zlicza impulsy na wejściu zegara w systemie dwójkowym, od 0 do 15, a potem zaczyna od 0.

To układ z 14 wyprowadzeniami z wcięciem przy pinie 1. Każdy licznik ma wejście zegara, pin resetu, który ustawia go z powrotem na 0 po podaniu stanu wysokiego, i cztery wyjścia. Licznik rośnie, gdy zegar opada ze stanu wysokiego do niskiego. Układy HCT działają na 5 V i przyjmują poziomy sygnałów TTL.

Każde wyjście działa z połową prędkości poprzedniego, więc przydaje się do dzielenia zegara.
