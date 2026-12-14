## title

Wybierz buzzer pasywny

## summary

Buzzer pasywny nie ma własnej melodii. Układ 555 daje mu sygnał, a on gra o tej wysokości dźwięku.

## complete

Twój buzzer gra dźwięk. Układ 555 przełącza swoje wyjście setki razy na sekundę. Buzzer pasywny podąża za tym sygnałem, więc dźwięk jest taki, jaki ustawia układ. Buzzer magnetyczny i mały buzzer piezo działają tak samo, z innym brzmieniem i innym prądem.

## step:add-capacitor

Układ 555 i jego dwa rezystory są gotowe. Dodaj **kondensator ceramiczny** od pinów 2 i 6 układu do szyny −. Jego 100 nF jest w sam raz.

## step:add-buzzer

Dodaj **buzzer pasywny** od wyjścia układu (pin 3) do szyny −. **Buzzer magnetyczny** albo **mały buzzer piezo** też się nada. Naciśnij **Uruchom**.

## hint:needs-capacitor

Przeciągnij **kondensator ceramiczny** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:capacitor-not-on-timer

Jedna nóżka kondensatora musi dzielić kolumnę z Przewodem od pinów 2 i 6. Druga nóżka idzie do szyny −.

## hint:needs-buzzer

Przeciągnij **buzzer pasywny** z szuflady **Części**.

## hint:buzzer-not-on-output

Nóżka + buzzera musi dzielić kolumnę z pinem 3 układu.

## hint:buzzer-not-to-minus

Nóżka − buzzera musi iść do szyny −.

## hint:keep-running

Pozwól obwodowi działać jeszcze chwilę.

## hint:no-sound

Buzzer nigdy nie dostaje wysokiego napięcia. Sprawdź kondensator i czy buzzer jest na pinie 3.

## hint:stuck-on

Napięcie na buzzerze nigdy nie spada. Układ się nie przełącza. Sprawdź kondensator.

## deeper:passive-or-active

Buzzer pasywny to tylko cewka albo kryształ, który się porusza, gdy zmienia się napięcie. Wysokość dźwięku pochodzi z sygnału, więc jeden buzzer może zagrać wiele dźwięków. Buzzer aktywny ma własny oscylator i gra zawsze jeden dźwięk. Pasywny jest tańszy w produkcji i potrzebuje źródła sygnału, takiego jak układ 555 albo tone() płytki.
