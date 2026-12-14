## title

Wybierz transoptor

## summary

Transoptor przekazuje sygnał światłem, więc między obiema stronami nie ma przewodu.

## complete

Przycisk zapalił malutką diodę LED wewnątrz układu. Jej światło włączyło tranzystor po drugiej stronie, który zapalił twoją diodę LED. TLP521, LTV817, 4N25 i 4N35 robią to wszystkie. 4N25 i 4N35 mają sześć pinów, więc sprawdź, gdzie są piny wyjściowe.

## step:add-chip

**Przycisk** i rezystor 1 kΩ są gotowe po stronie wejścia. Dodaj układ **transoptor** nad środkową przerwą, obok nich. Każdy się nada: TLP521, LTV817, 4N25 albo 4N35.

## step:add-led

Dodaj **rezystor** 1 kΩ i zieloną **diodę LED** od strony + do wyjścia układu. Naciśnij **Uruchom** i przytrzymaj przycisk za pomocą **Wciśnij i przytrzymaj**. Dioda LED się zapala.

## hint:needs-chip

Przeciągnij układ transoptora z szuflady **Części** do środkowej przerwy.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:led-off-when-pressed

Dioda LED nie świeci. Przytrzymaj przycisk i sprawdź, czy krótka nóżka diody LED łączy się z pinem wyjściowym układu.

## deeper:isolation

Obie strony transoptora są **odizolowane**: przez przerwę przechodzi tylko światło. Dzięki temu hałaśliwa lub wysokonapięciowa strona nie uszkodzi delikatnej. 4N35 przepuszcza więcej prądu niż 4N25 przy tym samym prądzie wejściowym.
