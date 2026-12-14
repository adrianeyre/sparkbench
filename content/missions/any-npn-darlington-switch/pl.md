## title

Przełącznik z Darlingtonem NPN

## summary

Tranzystor Darlingtona mieści dwa tranzystory w jednej obudowie. Użyj jednego, aby włączać diodę LED przyciskiem.

## complete

Twój przełącznik z Darlingtonem działa. Dwa tranzystory w jednej obudowie dają ogromne wzmocnienie, więc mały prąd bazy włącza diodę LED. MPSA13, TIP122 albo zwykły Darlington NPN wykonałyby tę pracę. Darlington potrzebuje na bazie około 1,4 V i nigdy nie otwiera się całkowicie.

## step:add-darlington

Dodaj **tranzystor Darlingtona NPN**. **MPSA13** to dobry początek. **TIP122** albo zwykły **Darlington NPN** też się nadadzą. Jego emiter (E) idzie do czarnego przewodu. Jego baza (B) idzie przy rezystorze 10 kΩ. Jego kolektor (C) idzie przy krótkiej nóżce diody LED.

## step:add-button

Dodaj **przycisk** od czerwonego przewodu do rezystora 10 kΩ. Naciśnij **Uruchom** i przytrzymaj go przyciskiem **Wciśnij i przytrzymaj**. Dioda LED świeci.

## hint:needs-darlington

Przeciągnij tranzystor Darlingtona NPN z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:emitter-not-to-minus

Emiter (E) musi być w jednej kolumnie z czarnym przewodem, aby łączył się z −.

## hint:base-not-to-resistor

Baza (B, środkowa nóżka) musi być w jednej kolumnie z rezystorem 10 kΩ.

## hint:collector-not-to-led

Kolektor (C) musi być w jednej kolumnie z krótką nóżką diody LED.

## hint:needs-button

Przeciągnij przycisk z szuflady **Części**.

## hint:led-current

Prąd diody LED nie jest jeszcze właściwy.

## hint:led-off

Dioda LED nie świeci. Przytrzymaj przycisk za pomocą **Wciśnij i przytrzymaj**. Sprawdź, czy przycisk łączy czerwony przewód z rezystorem 10 kΩ.

## deeper:gain

Darlington ma wzmocnienie rzędu tysięcy, więc może włączać duży odbiornik małym prądem. Cena to napięcie: dwa spadki baza–emiter, około 1,4 V. TIP122 ma też w środku małe rezystory, więc potrzebuje większego prądu bazy niż MPSA13. Dlatego ta Misja używa 10 kΩ, a nie 1 MΩ. TIP122 może przenosić 5 A.
