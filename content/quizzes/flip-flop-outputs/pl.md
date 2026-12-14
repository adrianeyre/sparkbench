## title

Przerzutniki ustawione i wyczyszczone

## summary

Piny PRE i CLR przerzutnika wymuszają jego wyjście bez żadnego zegara. Przewidź wynik.

## question:d-hct74-preset

W 74HCT74 wejście PRE (pin 4) jest utrzymywane w stanie niskim. To wymusza stan wysoki na Q (pin 5). Jakie napięcie jest na Q, przy obciążeniu 10 kΩ?

## explain:d-hct74-preset

PRE to wejście aktywne w stanie niskim: ściągnięcie go do stanu niskiego ustawia Q na wysoki, niezależnie od zegara i D. Q ma około 5 V.

## question:d-ls74-clear

W 74LS74 wejście CLR (pin 1) jest utrzymywane w stanie niskim. To wymusza stan niski na Q, więc Q̄ (pin 6) przechodzi w stan wysoki. Jaki prąd płynie w obciążeniu 1 kΩ na Q̄?

## explain:d-ls74-clear

CLR jest aktywne w stanie niskim: ściągnięcie go do stanu niskiego czyści Q, więc Q̄ jest wysokie. Wyjście 74LS zachowuje się jak 100 Ω szeregowo z 5 V: 5 V ÷ 1100 Ω to około 4,5 mA.

## question:jk-hct112-clear

W 74HCT112 wejście CLR (pin 15) jest utrzymywane w stanie niskim. To wymusza stan niski na Q, więc Q̄ (pin 6) przechodzi w stan wysoki. Jakie napięcie jest na Q̄, przy obciążeniu 10 kΩ?

## explain:jk-hct112-clear

CLR jest aktywne w stanie niskim. Czyści Q, więc Q̄ jest wysokie: około 5 V.

## question:jk-ls112-preset

W 74LS112 wejście PRE (pin 4) jest utrzymywane w stanie niskim. To wymusza stan wysoki na Q (pin 5). Jaki prąd płynie w obciążeniu 1 kΩ na Q?

## explain:jk-ls112-preset

PRE jest aktywne w stanie niskim: ustawia Q na wysoki. Wyjście 74LS zachowuje się jak 100 Ω szeregowo z 5 V, więc prąd to około 5 V ÷ 1100 Ω, 4,5 mA.
