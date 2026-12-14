## title

Usterki zasilania

## summary

Regulatory i zasilacze, które dają złe napięcie albo żadne. Znajdź błąd.

## question:no-input

Dioda LED regulatora pozostaje ciemna. Który przewód jest zły?

## hint:no-input

Czy nóżka IN regulatora jest połączona z szyną +?

## explain:no-input

Przewód do nóżki IN regulatora prowadzi donikąd. Żadne napięcie nie dociera do regulatora, więc nic z niego nie wychodzi.

## question:no-output

Dioda LED pozostaje ciemna, ale zasilanie jest w porządku. Która część jest zła?

## hint:no-output

Regulator potrzebuje podłączonych wszystkich trzech nóżek. Która nóżka jest sama?

## explain:no-output

Nóżka OUT stoi we własnym rzędzie, więc nic nie łączy jej z diodą LED. Regulator działa, ale jego napięcie nigdy nie dociera do obciążenia.

## question:output-short

Dioda LED pozostaje ciemna, a regulator się nagrzewa. Co jest nie tak?

## hint:output-short

Czy coś łączy wyjście regulatora bezpośrednio z szyną −?

## explain:output-short

Ten przewód łączy wyjście bezpośrednio z szyną −. Regulator jest zwarty i nagrzewa się, próbując przepchnąć przez nią prąd.

## question:cap-backwards

Duży kondensator na wejściu regulatora puchnie i się psuje. Co jest nie tak?

## hint:cap-backwards

Kondensator elektrolityczny ma długą nóżkę +. W którą stronę jest skierowana?

## explain:cap-backwards

Kondensator jest włożony odwrotnie. Elektrolityczny wytrzymuje wstecz tylko około 1 V, więc ulega uszkodzeniu.

## question:supply-too-low

Ten 7805 powinien dawać 5 V, ale jego wyjście jest niższe, a dioda LED świeci słabo. Która część jest zła?

## hint:supply-too-low

7805 potrzebuje na wejściu co najmniej 7 V. Co dostaje?

## explain:supply-too-low

Zasilacz stanowiskowy jest ustawiony na 3 V. 7805 potrzebuje około 2 V więcej niż jego wyjście, więc z tego nie osiągnie 5 V. Podnieś zasilacz do 9 V lub więcej.

## question:led-too-much

Dioda LED przy baterii błyska i gaśnie na dobre. Która część jest zła?

## hint:led-too-much

Sprawdź wartość rezystora.

## explain:led-too-much

Rezystor ma tylko 1 Ω. Wtedy koszyk na baterie 6 V przepycha przez diodę LED o wiele za duży prąd i ona się przepala. Właściwe jest około 330 Ω.
