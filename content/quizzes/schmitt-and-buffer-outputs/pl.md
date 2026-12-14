## title

Bramki Schmitta i bufory

## summary

Przewidź wyjście bramek Schmitta, buforów i konwertera poziomów.

## question:not-ls04

Bramka NOT 74LS04 na 5 V ma wejście w stanie niskim i napędza obciążenie 1 kΩ. Jaki mniej więcej prąd płynie w obciążeniu?

## explain:not-ls04

Niski na wejściu daje wysoki na wyjściu. Wyjście 74LS zachowuje się jak 100 Ω szeregowo z 5 V, więc prąd to 5 V ÷ 1100 Ω, około 4,5 mA.

## question:schmitt-hct14

Inwerter Schmitta 74HCT14 na 5 V ma wejście w stanie niskim. Jakie napięcie jest na jego wyjściu przy obciążeniu 10 kΩ?

## explain:schmitt-hct14

Inwerter Schmitta nadal odwraca swoje wejście. Niski na wejściu daje wysoki na wyjściu: około 5 V.

## question:schmitt-ls14

Inwerter Schmitta 74LS14 na 5 V ma wejście w stanie niskim i napędza obciążenie 1 kΩ. Jaki mniej więcej prąd płynie w obciążeniu?

## explain:schmitt-ls14

Niski na wejściu daje wysoki na wyjściu. Przy 100 Ω wyjścia 74LS prąd to około 5 V ÷ 1100 Ω, czyli 4,5 mA.

## question:schmitt-cd40106

Inwerter Schmitta CD40106 na 5 V ma wejście w stanie niskim. Jakie napięcie jest na jego wyjściu przy obciążeniu 10 kΩ?

## explain:schmitt-cd40106

Niski na wejściu daje wysoki na wyjściu: około 5 V.

## question:schmitt-nand-hc132

Bramka NAND Schmitta 74HC132 na 5 V ma oba wejścia w stanie niskim. Jakie napięcie jest na jej wyjściu przy obciążeniu 10 kΩ?

## explain:schmitt-nand-hc132

NAND jest wysoka, chyba że oba wejścia są wysokie. Oba są niskie, więc wyjście ma 5 V.

## question:schmitt-nand-cd4093

Bramka NAND Schmitta CD4093 na 5 V ma jedno wejście w stanie wysokim i jedno w niskim. Jakie napięcie jest na jej wyjściu przy obciążeniu 10 kΩ?

## explain:schmitt-nand-cd4093

Jedno wejście jest niskie, więc wyjście NAND jest wysokie: około 5 V.

## question:buffer-cd4050

Bufor CD4050 na 5 V ma wejście trzymane w stanie wysokim przez przełącznik. Jakie napięcie jest na jego wyjściu przy obciążeniu 10 kΩ?

## explain:buffer-cd4050

Bufor kopiuje swoje wejście, ale z mocnym wyjściem. Wysoki na wejściu daje wysoki na wyjściu: około 5 V.

## question:buffer-hc4050

Bufor 74HC4050 na 5 V ma wejście trzymane w stanie wysokim przez przełącznik i napędza obciążenie 1 kΩ. Jaki mniej więcej prąd płynie w obciążeniu?

## explain:buffer-hc4050

Wysoki na wejściu daje wysoki na wyjściu. Wyjście tego bufora zachowuje się jak około 200 Ω szeregowo z 5 V, więc obciążenie niesie około 5 V ÷ 1200 Ω, czyli 4,2 mA.

## question:level-shifter-high-side

Konwerter poziomów łączy stronę 3,3 V i stronę 5 V. Gdy nic nie jest wciśnięte, jakie napięcie jest na pinie HV1 strony 5 V?

## explain:level-shifter-high-side

Każdy kanał ma rezystor podciągający po obu stronach. Gdy żaden sygnał nie ściąga go w dół, HV1 siedzi na 5 V strony wysokiej.
