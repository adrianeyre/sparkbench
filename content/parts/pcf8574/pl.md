<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PCF8574** daje płytce osiem dodatkowych pinów, **P0** do **P7**, przez I2C. Płytka zapisuje jeden bajt, by ustawić wszystkie osiem naraz, i odczytuje jeden bajt, by zobaczyć je wszystkie.

Pin ustawiony na 0 mocno ściąga do masy, więc może przyjąć prąd diody LED podłączonej od zasilania. Pin ustawiony na 1 to tylko słabe podciągnięcie, więc przycisk do masy może go ściągnąć w dół, a płytka odczytuje go jako wejście. Dlatego każdy pin startuje od 1 i dlatego diody LED na nim świecą, gdy pin ma 0.

**A0**, **A1** i **A2** ustalają jego adres od 0x20 do 0x27, więc osiem może dzielić magistralę. **INT** przechodzi w stan niski, gdy wejście się zmieni, aż płytka odczyta piny. Działa od 2,5 V do 6 V.

To układ na nakładce za większością znakowych wyświetlaczy LCD, używany do dodatkowych przycisków, diod LED i klawiatur.
