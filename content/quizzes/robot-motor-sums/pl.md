## title

Obliczenia silników robota

## summary

Koszyk z czterema ogniwami AA zasila silniki kół robota. Oblicz, co dostają silniki i dioda stanu.

## question:motor-voltage

Koszyk z czterema ogniwami po 1,5 V zasila oba silniki kół przez przełącznik, obok siebie (równolegle). Jakie napięcie dociera do zacisku L+ lewego silnika?

## explain:motor-voltage

Cztery ogniwa połączone szeregowo dają 4 × 1,5 V = 6 V. Obok siebie każdy silnik dostaje całe 6 V, minus trochę, które ginie w koszyku.

## question:motors-in-series

Teraz oba silniki są połączone szeregowo przy koszyku 6 V: L− łączy się z R+. Jakie napięcie jest w punkcie między nimi?

## explain:motors-in-series

Dwa takie same silniki połączone szeregowo dzielą napięcie po równo, jak dwa równe rezystory. Każdy bierze 3 V, więc punkt między nimi ma 3 V.

## question:red-status-led

Czerwona dioda stanu (około 2 V) i rezystor 470 Ω są podłączone do zasilania 6 V. Jaki prąd pobiera dioda?

## explain:red-status-led

Rezystor bierze 6 V − 2 V = 4 V. Wtedy 4 V ÷ 470 Ω ≈ 8,5 mA.

## question:green-status-led

Wstaw zieloną diodę stanu (około 2,1 V) i rezystor 330 Ω. Jaki prąd pobiera teraz?

## explain:green-status-led

Rezystor bierze 6 V − 2,1 V = 3,9 V. Wtedy 3,9 V ÷ 330 Ω ≈ 12 mA.
