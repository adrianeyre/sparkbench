## title

Prostowanie i wygładzanie

## summary

Generator funkcyjny wychyla się w obie strony. Mostek prostowniczy i kondensator zamieniają to w stałe napięcie.

## complete

Mostek sprawił, że wahania generatora płyną w jedną stronę, a kondensator wypełnił luki między garbami. Zostaje tylko małe tętnienie, więc dioda LED świeci równo.

## step:add-bridge

Źródłem jest **generator funkcyjny**. Jego napięcie waha się między + a − 50 razy na sekundę. Dodaj **mostek prostowniczy**. Jego dwie nóżki **~** idą do czerwonego i czarnego przewodu. Jego nóżka **+** idzie do rezystora.

## step:add-led

Dodaj **diodę LED** od rezystora do nóżki **−** mostka, długa nóżka przy rezystorze. Naciśnij **Uruchom**. Świeci, ale trochę migocze, 100 razy na sekundę.

## step:add-capacitor

Dodaj **kondensator elektrolityczny** między nóżkami **+** i **−** mostka. Jego długa nóżka, oznaczona **+**, idzie do nóżki **+** mostka. Ustaw jego **Pojemność** na 470 µF. Naciśnij **Uruchom**. Napięcie teraz utrzymuje się między garbami.

## hint:needs-generator

Źródłem powinien być generator funkcyjny. Zostaw go takim, jaki jest.

## hint:needs-bridge

Przeciągnij mostek prostowniczy z szuflady **Części** na płytkę.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:ac-not-joined

Dwie nóżki oznaczone ~ przyjmują wahające się napięcie: jedna do czerwonego przewodu, jedna do czarnego.

## hint:dc-not-to-resistor

Nóżka + mostka musi dzielić kolumnę z rezystorem.

## hint:led-not-in-place

Dioda LED idzie od rezystora do nóżki − mostka: długa nóżka przy rezystorze.

## hint:keep-running

Pozwól **Uruchom** działać przez chwilę.

## hint:led-dark

Dioda LED pozostaje ciemna. Czy jest włożona właściwą stroną?

## hint:needs-capacitor

Przeciągnij kondensator elektrolityczny z szuflady **Części** na płytkę.

## hint:capacitor-not-in-place

Kondensator idzie między nóżki + i − mostka, jego nóżka + przy nóżce + mostka.

## hint:not-smooth

Napięcie nadal spada nisko między garbami. Czy kondensator jest na miejscu?

## deeper:ripple

Bez kondensatora wyjście mostka spada do zera 100 razy na sekundę. Kondensator magazynuje ładunek na każdym szczycie i oddaje go w lukach. Większy kondensator daje mniejsze tętnienie. Mostek traci około 1,4 V, bo za każdym razem przewodzą dwie diody.
