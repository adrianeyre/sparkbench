## title

Wybierz układ melodii

## summary

Układ melodii zapamiętuje melodię i sam ją gra. UM66 gra Jingle Bells, a UM3481 gra Odę do radości.

## complete

Twój układ gra swoją melodię. Przechowuje piosenkę w środku i wysyła każdą nutę do piezo jako szybki sygnał włącz-wyłącz. Oba układy potrzebują tylko trzech nóżek, więc mieszczą się w kartce muzycznej. Pracują przy 3 V: więcej niż około 4,5 V by je uszkodziło.

## step:add-chip

Bateria daje 3 V, jak bateria guzikowa w kartce. Dodaj **układ melodii**. **Układ melodii (UM3481)** gra Odę do radości. **Układ melodii (UM66)** też się nada. Jego nóżka VDD idzie do +, a nóżka VSS do −.

## step:add-piezo

Dodaj **tarczę piezo** od nóżki OUT układu do szyny −. Naciśnij **Uruchom** i włącz dźwięk.

## hint:needs-chip

Przeciągnij **układ melodii** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:chip-power

Nóżka VDD układu musi iść do szyny +.

## hint:chip-ground

Nóżka VSS układu musi iść do szyny −.

## hint:needs-piezo

Przeciągnij **tarczę piezo** z szuflady **Części**.

## hint:piezo-not-on-out

Nóżka + piezo musi być w jednej kolumnie z nóżką OUT układu.

## hint:keep-running

Pozwól obwodowi pracować trochę dłużej.

## hint:no-sound

Piezo nie dostaje sygnału. Sprawdź nóżki układu i nóżkę + piezo.

## hint:stuck-on

Napięcie na piezo nigdy nie spada. Sprawdź, czy jego nóżka − idzie do szyny −.

## deeper:same-chip-new-tune

Oba układy to ten sam projekt z wypaloną inną melodią. UM3481 gra trochę szybciej, około 180 uderzeń na minutę. Każdy pobiera około 0,1 mA, więc bateria guzikowa może je zasilać przez wiele dni.
