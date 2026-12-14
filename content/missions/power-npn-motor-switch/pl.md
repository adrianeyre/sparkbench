## title

Przełącznik silnika z tranzystorem mocy

## summary

Tranzystor NPN mocy może przenieść prąd, którego potrzebuje silnik. Użyj jednego, żeby uruchomić silnik.

## complete

Twój silnik działa. Mały prąd przez rezystor bazy pozwala płynąć znacznie większemu prądowi przez silnik. TIP31C, TIP41C, MJE3055 albo BD139 – każdy zrobiłby tę robotę. Dioda wyłapuje przepięcie, które silnik wytwarza przy zatrzymaniu.

## step:add-transistor

Dodaj **tranzystor NPN mocy**. **TIP31C** to dobry początek. **TIP41C**, **MJE3055** albo **BD139** też się nadadzą. Jego emiter (E) idzie do czarnego przewodu. Jego baza (B) idzie przy rezystorze 470 Ω. Jego kolektor (C) idzie przy dolnej nóżce silnika.

## step:add-button

Dodaj **przycisk** od czerwonego przewodu do rezystora 470 Ω. Naciśnij **Uruchom** i przytrzymaj go za pomocą **Wciśnij i przytrzymaj**. Silnik się kręci.

## hint:needs-transistor

Przeciągnij tranzystor NPN mocy z szuflady **Części**. TIP31C to dobry wybór.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:emitter-not-to-minus

Emiter (E) musi dzielić kolumnę z czarnym przewodem, żeby łączył się z −.

## hint:base-not-to-resistor

Baza (B, środkowa nóżka) musi dzielić kolumnę z rezystorem 470 Ω.

## hint:collector-not-to-motor

Kolektor (C) musi dzielić kolumnę z dolną nóżką silnika.

## hint:needs-button

Przeciągnij przycisk z szuflady **Części**.

## hint:motor-current

Prąd silnika nie jest jeszcze właściwy.

## hint:motor-off

Silnik nie działa. Przytrzymaj przycisk za pomocą **Wciśnij i przytrzymaj**. Sprawdź, czy przycisk łączy czerwony przewód z rezystorem 470 Ω.

## deeper:tab

Tranzystory mocy mają metalową blaszkę. Odprowadza ciepło. Silnik może pobierać amper lub więcej, a mały tranzystor TO-92 by się spalił. TIP31C przenosi 3 A, TIP41C 6 A, a MJE3055 10 A.
