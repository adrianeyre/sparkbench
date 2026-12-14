## title

Pola dotykowe na klawiaturze

## summary

MPR121 wyczuwa palec w pobliżu dowolnego z dwunastu pól, bez ruchomych części. Płytka wypisuje pola, których dotykasz.

## complete

Twoja klawiatura dotykowa działa. Układ MPR121 wyczuwa maleńką zmianę w każdym polu, gdy zbliża się palec. Płytka pyta go przez I2C, które pola są dotykane, wypisuje numer każdego pola i zapala diodę LED, dopóki jakieś pole jest dotykane.

## step:add-led

**Klawiatura dotykowa (MPR121)** już leży na Stanowisku, połączona z płytką: VCC do **3V3**, SDA do **A4** i SCL do **A5**. Dodaj czerwoną **diodę LED** i rezystor 220 Ω, żeby pokazać dotyk. Rezystor idzie od pinu **D13** płytki do długiej nóżki diody LED. Krótka nóżka idzie przy czarnym przewodzie.

## step:touch-a-pad

Naciśnij **Uruchom**. Zaznacz klawiaturę i naciśnij **Pole dotykowe 5**. Płytka wypisuje, że pole zostało dotknięte, i dioda LED się zapala.

## tip:touch-a-pad

Naciśnij **Uruchom**, potem zaznacz klawiaturę i naciśnij **Pole dotykowe 5**.

## hint:needs-led

Przeciągnij **diodę LED** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:keypad-sda-not-on-a4

Przewód SDA klawiatury musi sięgać pinu **A4** płytki. Jest już podłączony: nie przesuwaj go.

## hint:led-not-on-d13

Rezystor i dioda LED muszą tworzyć łańcuch od pinu **D13** płytki do czarnego przewodu. Długa nóżka diody LED jest skierowana do rezystora.

## hint:no-touch

Płytka nie zauważyła dotyku. Naciśnij **Uruchom**, potem naciśnij **Pole dotykowe 5**.

## hint:led-lit

Prąd diody LED nie jest jeszcze właściwy.

## hint:no-touch-seen

Dioda LED jest ciemna. Naciśnij **Uruchom**, zaznacz klawiaturę i naciśnij **Pole dotykowe 5**.

## deeper:capacitive-touch

Palec przy polu dodaje do niego odrobinę pojemności. MPR121 ładuje i rozładowuje każde pole wiele razy na sekundę i zauważa zmianę. Nic nie trzeba naciskać, a pole może leżeć pod cienką warstwą plastiku.
