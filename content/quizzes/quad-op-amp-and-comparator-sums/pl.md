## title

Obliczenia z poczwórnymi wzmacniaczami operacyjnymi i komparatorami

## summary

TL074 podlega regułom LM324. LM2903 i LM2901 ściągają swoje wyjścia do stanu niskiego.

## question:tl074-follower

Jeden wzmacniacz operacyjny w TL074 jest wtórnikiem. Jego wejście pochodzi z 10 kΩ nad 20 kΩ przy 9 V. Jakie jest napięcie na jego wyjściu (pin 1)?

## explain:tl074-follower

Wejście to dwie trzecie z 9 V: 6 V. Wtórnik je kopiuje, więc wyjście ma 6 V.

## question:tl074-gain-load

Wzmacniacz operacyjny w TL074 ma wzmocnienie 2 i wejście 1,5 V. Jaki prąd płynie przez obciążenie 2,2 kΩ na jego wyjściu?

## explain:tl074-gain-load

Wyjście to 2 × 1,5 V = 3 V. Obciążenie przewodzi 3 V ÷ 2200 Ω, około 1,4 mA.

## question:lm2903-plus

Wejście + układu LM2903 pochodzi z 10 kΩ nad 4,7 kΩ, przy 9 V. Jakie jest napięcie na jego wejściu +?

## explain:lm2903-plus

4,7 kΩ dostaje 4,7 ÷ 14,7 z 9 V, czyli około 2,9 V.

## question:lm2903-led

Wejście + układu LM2903 (2,9 V) jest poniżej jego wejścia − (4,5 V), więc jego wyjście ściąga do stanu niskiego. Żółta dioda LED i 1 kΩ wiszą od +9 V do wyjścia. Jaki prąd płynie przez diodę LED?

## explain:lm2903-led

Niskie wyjście działa jak przełącznik do −. Rezystor dostaje około 9 − 1,8 = 7,2 V, więc 7,2 V ÷ 1000 Ω to około 7,2 mA.

## question:lm2901-led

LM2901 jest podłączony tak samo, z zieloną diodą LED na 470 Ω. Jego wyjście ściąga do stanu niskiego. Jaki prąd płynie przez diodę LED?

## explain:lm2901-led

Rezystor dostaje około 9 − 2 = 7 V, więc 7 V ÷ 470 Ω to około 15 mA.

## question:lm2901-resistor

Gdy wyjście LM2901 jest niskie, jakie jest napięcie na rezystorze 470 Ω diody LED?

## explain:lm2901-resistor

Zielona dioda LED zabiera około 2 V z 9 V, a niskie wyjście prawie nic. Rezystor dostaje około 7 V.
