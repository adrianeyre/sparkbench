## title

Wymień migacz 555

## summary

Cztery różne układy 555 wykonują tę samą pracę. Użyj dowolnego, żeby migała dioda LED.

## complete

Twoja dioda LED miga. Układ ładuje kondensator przez oba rezystory, potem rozładowuje go przez jeden, a wyjście przełącza się za każdym razem. 555, ICM7555, TLC555 albo LMC555 wykonałyby tę pracę. Wersje CMOS potrzebują znacznie mniej prądu.

## step:add-timer

Dwa rezystory i kondensator są gotowe dla układu. Dodaj **układ 555**. Zwykły **555** to dobry początek. **ICM7555**, **TLC555** albo **LMC555** też się nada. Pin 1 idzie do czarnego przewodu. Piny 4 i 8 idą do czerwonego przewodu. Piny 2 i 6 idą przy nóżce + kondensatora.

## step:add-led

Dodaj **diodę LED** od rezystora 470 Ω na wyjściu układu (pin 3) do czarnego przewodu. Jej długa nóżka jest skierowana do rezystora. Naciśnij **Uruchom** i patrz, jak miga przez kilka sekund.

## hint:needs-timer

Przeciągnij układ 555 z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:no-power

Pin 8 musi dzielić kolumnę z czerwonym przewodem.

## hint:no-ground

Pin 1 musi dzielić kolumnę z czarnym przewodem.

## hint:threshold-not-on-capacitor

Pin 6 (próg) musi dzielić kolumnę z nóżką + kondensatora.

## hint:trigger-not-on-threshold

Pin 2 (wyzwalanie) musi być połączony Przewodem z pinem 6 (próg).

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:led-not-on-output

Dioda LED musi tworzyć łańcuch z rezystorem 470 Ω, od wyjścia układu (pin 3) do czarnego przewodu. Jej długa nóżka idzie przy rezystorze.

## hint:keep-running

Pozwól mu działać kilka sekund, żebyś zobaczył, jak miga.

## hint:never-on

Dioda LED się nie zapaliła. Sprawdź, czy jej długa nóżka jest przy rezystorze.

## hint:never-off

Dioda LED zostaje włączona. Sprawdź kondensator i czy piny 2 i 6 są połączone.

## deeper:cmos-timers

Zwykły 555 to układ bipolarny. ICM7555, TLC555 i LMC555 to CMOS. Ustalają te same czasy, tym samym wzorem:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Tutaj wychodzi 1,44 ÷ (21 000 × 0,00001), około 6,9 mrugnięcia na sekundę. Układy CMOS pobierają maleńkie prądy, więc mogą używać ogromnych rezystorów i małych kondensatorów dla wolnych czasów. Ich wyjścia sięgają też aż do napięcia zasilania.
