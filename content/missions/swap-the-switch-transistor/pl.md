## title

Wymień tranzystor przełączający

## summary

Wiele małych tranzystorów NPN wykonuje tę samą pracę. Użyj któregokolwiek, aby włączać diodę LED przyciskiem.

## complete

Twoja dioda LED świeci. BC337, BC548, BC549, BC550, 2N4401, S8050, 2N5551 albo MPSA42 wykonałyby tę pracę. Różnią się wzmocnieniem, prądem, który przenoszą, i napięciem, które wytrzymują. Do małego przełącznika diody LED nadaje się każdy.

## step:add-transistor

Dodaj mały **tranzystor NPN**. **BC337** to dobry początek. **BC548**, **BC549**, **BC550**, **2N4401**, **S8050**, **2N5551** albo **MPSA42** też się nada. Jego emiter (E) idzie do czarnego przewodu. Jego baza (B) idzie przy rezystorze 10 kΩ. Jego kolektor (C) idzie przy krótkiej nóżce diody LED.

## step:add-button

Dodaj **przycisk** od czerwonego przewodu do rezystora 10 kΩ. Naciśnij **Uruchom** i przytrzymaj go przyciskiem **Wciśnij i przytrzymaj**. Dioda LED świeci.

## hint:needs-transistor

Przeciągnij mały tranzystor NPN z szuflady **Części**. BC337 to dobry wybór.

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

## deeper:lookalikes

Te tranzystory wyglądają podobnie i wszystkie mają te same trzy nóżki: E, B i C. Ich numery pokazują różnice. BC337 przenosi do 800 mA. 2N5551 i MPSA42 wytrzymują dużo wyższe napięcie, ponad 100 V. 2N4401 i S8050 to dobre uniwersalne tranzystory. Nic z tego nie ma znaczenia dla jednej małej diody LED, więc każdy się nada.
