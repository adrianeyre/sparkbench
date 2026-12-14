## title

Referencja Zenera

## summary

Dioda Zenera utrzymuje stabilne napięcie. Każda dioda Zenera ma swoją wartość, na przykład 3,3 V, 5,1 V albo 12 V.

## complete

Dioda Zenera utrzymała stabilne napięcie na sobie, a rezystor wziął resztę z 18 V. Każda dioda Zenera trzyma swoją liczbę: ta 3,3 V trzyma około 3,3 V, ta 12 V około 12 V. Dioda TVS to wytrzymała dioda Zenera, która chroni obwód przed skokami napięcia.

## step:add-zener

Źródłem jest **zasilacz DC** ustawiony na 18 V. Rezystor 470 Ω prowadzi do pustej kolumny. Dodaj **diodę Zenera** od tej kolumny do −, odwrotnie: jej pasek idzie do rezystora. **Dioda Zenera 5,1 V** to dobry początek. Dioda Zenera **3,3 V**, **4,7 V**, **6,2 V**, **9,1 V**, **12 V** albo **dioda TVS** też się nada. Naciśnij **Uruchom**.

## step:add-led

Dodaj **diodę LED** za rezystorem 1 kΩ. Jej długa nóżka idzie przy rezystorze. Naciśnij **Uruchom**. Dioda LED świeci ze stabilnego napięcia, które tworzy dioda Zenera.

## hint:needs-zener

Przeciągnij diodę Zenera z szuflady **Części** na płytkę.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:zener-not-to-minus

Gładki koniec diody Zenera (anoda) musi iść do szyny −.

## hint:zener-not-to-resistor

Pasek diody Zenera (katoda) musi dzielić kolumnę z rezystorem 470 Ω.

## hint:zener-current

Prąd diody Zenera nie jest jeszcze prawidłowy.

## hint:zener-not-holding

Dioda Zenera nie przewodzi w kierunku zaporowym. Jej pasek musi być skierowany do rezystora, a zasilacz musi dawać 18 V.

## hint:zener-voltage

Napięcie na diodzie Zenera nie jest jeszcze prawidłowe.

## hint:zener-high

Napięcie jest za wysokie. Czy dioda Zenera jest włożona we właściwą stronę?

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części** na płytkę.

## hint:led-not-in-place

Dioda LED idzie od rezystora 1 kΩ do −, z długą nóżką przy rezystorze.

## hint:led-current

Prąd diody LED nie jest jeszcze prawidłowy.

## hint:led-dark

Dioda LED jest ciemna. Czy jest włożona we właściwą stronę?

## hint:supply-not-18

Zaznacz zasilacz i ustaw jego **Napięcie** na 18 V.

## deeper:zener-share

Włączona odwrotnie, dioda Zenera zachowuje się jak każda dioda: przewodzi przy około 0,7 V. Włączona właściwie, blokuje, dopóki napięcie na niej nie osiągnie wartości znamionowej, a wtedy mocno przewodzi i utrzymuje to napięcie. Rezystor bierze różnicę: dla diody Zenera 5,1 V przy 18 V na rezystorze 470 Ω jest 12,9 V, więc płynie około 27 mA.
