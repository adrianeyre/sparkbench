## title

Wybierz głośnik

## summary

Głośnik to zwój drutu. Głośnik 4 Ω, 8 Ω lub 16 Ω potrzebuje rezystora, żeby układ 555 mógł go napędzać.

## complete

Twój głośnik gra dźwięk. Rezystor 100 Ω ogranicza prąd, więc timer może napędzać cewkę. Głośnik 4 Ω pobrałby więcej prądu, a 16 Ω mniej, bo jedyne, co go ogranicza, to cewka. Rozmiar głośnika zmienia, jak głośno gra, a nie jak wysoki jest dźwięk.

## step:add-resistor

Timer 555 jest gotowy i gra dźwięk. Dodaj **rezystor** od wyjścia timera (pin 3) do wolnej kolumny. Zaznacz go i ustaw **Rezystancja** na 100 Ω.

## step:add-speaker

Dodaj **głośnik** od wolnej nóżki rezystora do szyny −. **Głośnik (16 Ω)** to dobry początek. **Głośnik (4 Ω)**, **mały głośnik** albo zwykły głośnik też się nadaje. Jego nóżka + idzie do rezystora. Naciśnij **Uruchom**.

## hint:needs-resistor

Przeciągnij **rezystor** z szuflady **Części** i ustaw go na 100 Ω.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:resistor-not-on-output

Jedna nóżka rezystora musi być w tej samej kolumnie co wyjście timera, pin 3.

## hint:needs-speaker

Przeciągnij **głośnik** z szuflady **Części**.

## hint:speaker-not-in-chain

Łańcuch musi iść tak: pin 3, rezystor, nóżka + głośnika, nóżka − głośnika, szyna −.

## hint:keep-running

Zostaw obwód uruchomiony trochę dłużej.

## hint:no-sound

W głośniku prawie nie płynie prąd. Sprawdź nóżki głośnika i rezystor.

## hint:stuck-on

Prąd płynie cały czas. Sprawdź, czy timer ma swój kondensator.

## deeper:coil-and-resistor

Przy prądzie stałym głośnik to tylko jego cewka. Rezystor 100 Ω i cewka 16 Ω są połączone szeregowo, więc gdy wyjście jest wysokie

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

Głośnik 4 Ω pobrałby tu około 41 mA. Rezystor robi większość ograniczania, więc sama mała cewka ciągnęłaby z timera za dużo prądu.
