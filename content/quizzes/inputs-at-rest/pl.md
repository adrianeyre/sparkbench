## title

Co czyta każde wejście w spoczynku?

## summary

Klawiatury i moduły wejściowe ściągają przewód w jedną stronę, gdy się je naciska. Powiedz, co każde czyta w spoczynku.

## question:keypad-1x4-rest

Klawiatura 1×4 ma przewód COM na −. Klawisz 1 ma rezystor podciągający 10 kΩ do zasilania 5 V. Żaden klawisz nie jest naciśnięty. Jakie jest napięcie na K1?

## explain:keypad-1x4-rest

Gdy żaden klawisz nie jest naciśnięty, nic nie łączy K1 z −. Rezystor podciągający trzyma go na 5 V. Naciśnięty klawisz ściągnąłby go do 0 V.

## question:keypad-4x4-rest

Klawiatura 4×4 ma wiersz 1 podciągnięty do 5 V rezystorem 10 kΩ. Kolumna 1 jest na −. Żaden klawisz nie jest naciśnięty. Jakie jest napięcie na R1?

## explain:keypad-4x4-rest

Każdy klawisz to przełącznik między wierszem a kolumną. Gdy żaden nie jest naciśnięty, wiersz 1 nie jest połączony z kolumną 1. Rezystor podciągający trzyma R1 na 5 V.

## question:keypad-3x4-rest

Klawiatura 3×4 ma wiersz 2 podciągnięty do 5 V rezystorem 10 kΩ. Kolumna 3 jest na −. Żaden klawisz nie jest naciśnięty. Jakie jest napięcie na R2?

## explain:keypad-3x4-rest

Klawisz łączy swój wiersz ze swoją kolumną tylko wtedy, gdy jest naciśnięty. W spoczynku rezystor podciągający trzyma R2 na 5 V. Naciśnięcie klawisza 6 ściągnęłoby go do 0 V.

## question:nav-rest

Przełącznik 5-kierunkowy ma COM na −. Jego pin UP ma rezystor podciągający 10 kΩ do 5 V. Nikt go nie naciska. Jakie jest napięcie na UP?

## explain:nav-rest

Naciśnięcie UP łączy jego pin z COM, który jest na 0 V. Nikt nie naciska, więc rezystor podciągający trzyma pin na 5 V.

## question:joystick-centre

Moduł joysticka jest zasilany 5 V, z drążkiem pośrodku. Jakie jest napięcie na VRx?

## explain:joystick-centre

Każda oś to potencjometr z drążkiem na suwaku. Pośrodku suwak jest w połowie drogi, więc VRx to połowa z 5 V: 2,5 V.

## question:ad-keypad-rest

Klawiatura AD jest zasilana 5 V. Żaden przycisk nie jest naciśnięty. Jakie jest napięcie na OUT?

## explain:ad-keypad-rest

OUT jest podciągnięte do zasilania przez 2 kΩ. Gdy żaden przycisk nie jest naciśnięty, nic go nie ściąga, więc OUT ma 5 V. Każdy przycisk ściągnąłby je do własnego niższego napięcia.

## question:encoder-rest

Enkoder obrotowy jest zasilany 5 V. Jego pokrętło stoi w miejscu. Jakie jest napięcie na jego pinie CLK?

## explain:encoder-rest

Enkoder ma rezystor podciągający 10 kΩ na CLK. Dopóki pokrętło stoi, nic nie ściąga CLK, więc czyta 5 V.
