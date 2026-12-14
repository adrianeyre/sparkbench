## title

Usterki układów komparatorów

## summary

Każdy komparator powinien ściągać swoje wyjście do stanu niskiego i zapalać diodę LED. Znajdź, co mu w tym przeszkadza.

## question:lm2903-unpowered

Dioda LED pozostaje ciemna. Który przewód jest w złym miejscu?

## hint:lm2903-unpowered

Układ potrzebuje zasilania na swoim pinie zasilania. Prześledź go do szyny +.

## explain:lm2903-unpowered

Przewód do pinu zasilania LM2903 jest o jedną kolumnę dalej. Bez zasilania nie może ściągnąć wyjścia do stanu niskiego.

## question:lm2903-led-backwards

LM2903 ściąga wyjście do stanu niskiego, ale dioda LED pozostaje ciemna. Co jest nie tak?

## hint:lm2903-led-backwards

W którą stronę powinna być skierowana dioda LED, między + a wyjściem?

## explain:lm2903-led-backwards

Dioda LED jest włożona odwrotnie, więc blokuje prąd do wyjścia.

## question:lm2901-reference

Dioda LED pozostaje ciemna. Który rezystor ma złą wartość?

## hint:lm2901-reference

Wejście + musi być poniżej wejścia −. Który rezystor ustala wejście +?

## explain:lm2901-reference

Dolny rezystor na wejściu + ma 47 kΩ, a nie 4,7 kΩ. To podnosi wejście + ponad wejście −, więc wyjście LM2901 pozostaje wyłączone.

## question:lm2901-unpowered

Dioda LED pozostaje ciemna. Który przewód jest w złym miejscu?

## hint:lm2901-unpowered

Pin 3 układu to jego zasilanie.

## explain:lm2901-unpowered

Przewód do pinu 3 jest o jedną kolumnę dalej, więc LM2901 nie ma zasilania.
