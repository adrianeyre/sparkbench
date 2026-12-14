<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC245** przekazuje osiem sygnałów między dwiema stronami, A i B. Nazywa się go nadajnikiem-odbiornikiem magistrali.

Gdy DIR jest w stanie wysokim, B0 do B7 kopiują A0 do A7. Gdy DIR jest w stanie niskim, A kopiuje B. Każde wyjście jest mocne, więc może wzmacniać słabe sygnały.

Gdy OĒ jest w stanie wysokim, odłącza się od obu stron. Wtedy inne układy mogą używać tych samych przewodów. Tak wiele układów dzieli jedną magistralę danych.

Działa od 2 V do 6 V i ma 20 pinów.
