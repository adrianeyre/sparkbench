## title

Tęcza na pierścieniu z 16 diod LED

## summary

Zamień pierścień z 16 adresowalnych diod LED w tęczę, która się obraca. Jeden przewód danych ustawia kolor każdej diody.

## complete

Tęcza się obraca. Każda dioda przekazuje dane dalej do następnej, więc jeden przewód dociera do wszystkich szesnastu. Każda adresowalna część LED działa tak samo: zmienia się tylko liczba diod.

## step:add-ring

Zasilacz USB podaje 5 V na czerwoną szynę, a płytka bierze stamtąd zasilanie. Płytka ma Program w **C**, który robi tęczę. Zaznacz płytkę, żeby go przeczytać.

Dodaj **pierścień LED RGB (16 diod)** z **rezystorem 330 Ω** od **D6** do jego **DIN**. Dodaj **kondensator 1000 µF** między szynami. Połącz **VCC** pierścienia z **+**, a **GND** z **−**.

## step:run-it

Naciśnij **Uruchom**. Wszystkie szesnaście diod świeci we wszystkich kolorach tęczy, a kolory obracają się wokół pierścienia.

## tip:run-it

Naciśnij **Uruchom** i patrz na pierścień.

## hint:needs-ring

Przeciągnij **pierścień LED RGB (16 diod)** z szuflady **Części**.

## hint:ring-not-powered

Pierścień potrzebuje **VCC** na czerwonej szynie **+** i **GND** na niebieskiej szynie **−**.

## hint:needs-capacitor

Dodaj **kondensator 1000 µF** między szynami: **+** do **+**, **−** do **−**.

## hint:ring-dark

Pierścień pozostaje ciemny. Sprawdź, czy **rezystor 330 Ω** idzie od **D6** do **DIN**, a nie do **DOUT**. Potem naciśnij **Uruchom**.

## deeper:hue

Program wybiera kolor dla każdej diody według jej barwy (hue), czyli liczby od 0 do 255, która biegnie wokół koła barw. Dioda 0 dostaje liczbę początkową, a każda następna o 16 więcej. Przy każdym obrocie liczba początkowa przesuwa się trochę i tęcza się obraca.
