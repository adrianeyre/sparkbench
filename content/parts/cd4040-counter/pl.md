<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4040** to 12-stopniowy licznik dwójkowy. Liczy za każdym razem, gdy CLK przechodzi ze stanu wysokiego w niski.

Q1 zmienia się przy każdym zliczeniu, Q2 przy co drugim, Q3 przy co czwartym i tak dalej aż do Q12. Odczytaj Q1 do Q12 jako liczbę dwójkową, a dostaniesz stan licznika, aż do 4095.

Każde wyjście zmienia się dwa razy wolniej niż poprzednie, więc licznik może też spowolnić zegar: Q4 to zegar ÷ 16.

Stan wysoki na RST cofa go do 0. To układ CMOS, który działa od 3 V do 15 V. Nieużywane wejścia podłącz do −.
