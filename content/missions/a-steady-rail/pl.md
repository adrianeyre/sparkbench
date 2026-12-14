## title

Stabilna szyna

## summary

Stabilizator zamienia wysokie, falujące napięcie na stabilne, niższe. Zbuduj szynę z zasilacza 18 V.

## complete

Stabilizator obniżył 18 V do stabilnego, niższego napięcia, a dioda LED zaświeciła się z niego. 7805 daje 5 V, 7812 daje 12 V, a AMS1117 daje 3,3 V. Nadmiar napięcia zamienia się w ciepło w stabilizatorze. Dwa kondensatory wygładzają wahania.

## step:add-regulator

Zasilacz daje 18 V. Dodaj **stabilizator**. Każdy się nada, na przykład **7805**, **7812** albo **AMS1117**. Podłącz jego nóżkę **IN** do szyny + i nóżkę **GND** do szyny −. Nóżkę **OUT** zostaw wolną.

## step:add-lamp

Dodaj **rezystor** i **czerwoną diodę LED** za nóżką **OUT**. Ustaw rezystor na 1 kΩ. Krótką nóżkę diody LED daj na szynę −. Naciśnij **Uruchom**. Dioda LED świeci, a wyjście jest dużo poniżej 18 V.

## step:add-capacitors

Dodaj dwa **kondensatory elektrolityczne 63 V**, żeby wygładzić szynę. 18 V byłoby za dużo dla małego kondensatora 16 V. Jeden daj między **IN** a **GND**, drugi między **OUT** a **GND**. Ich długie nóżki idą do wyższego napięcia. Kondensator na **IN** ustaw na 100 µF, a ten na **OUT** na 1 µF. Naciśnij **Uruchom**.

## hint:needs-regulator

Przeciągnij **stabilizator** z szuflady **Części** na płytkę.

## hint:input-not-wired

Nóżka **IN** stabilizatora musi iść do szyny +.

## hint:ground-not-wired

Nóżka **GND** stabilizatora musi iść do szyny −.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-led

Dodaj **diodę LED** za nóżką **OUT** stabilizatora.

## hint:output-voltage

Wyjście stabilizatora nie jest prawidłowe. Sprawdź, czy wszystkie trzy nóżki są podłączone.

## hint:output-low

Prawie żadne napięcie nie wychodzi. Sprawdź, czy **IN** jest na szynie +, a **GND** na szynie −.

## hint:output-high

Wyjście jest tak wysokie jak zasilanie. Sprawdź, czy **OUT** to nóżka, która zasila diodę LED.

## hint:led-current

Prąd diody LED nie jest prawidłowy. Czy rezystor jest ustawiony na 1 kΩ?

## hint:led-dark

Dioda LED jest ciemna. Czy jest włożona we właściwą stronę i podłączona do nóżki **OUT**?

## hint:needs-capacitors

Dodaj dwa **kondensatory**, po jednym z każdej strony stabilizatora.

## hint:cap-not-wired

Krótka nóżka każdego kondensatora idzie do szyny −.

## deeper:wasted-heat

Stabilizator liniowy spala to, czego nie wykorzystuje. 7805 przy 18 V obniża napięcie o 13 V. Przy przepływie 100 mA to 13 × 0,1 = 1,3 W ciepła. Dlatego duży spadek marnuje energię i się nagrzewa.

## deeper:dropout

Stabilizator potrzebuje, żeby jego wejście było trochę wyższe niż wyjście, by działać. 7805 potrzebuje na wejściu około 7 V. Stabilizatory z niskim spadkiem napięcia, takie jak LM2940, LP2950 i AMS1117, radzą sobie ze znacznie mniejszym.
