## title

Falhas de fusível e filtro

## summary

Uma campainha de 12 V tem um fusível e um capacitor X2 na protoboard. A cada vez algo queima: descubra por quê.

## question:blade-fuse-small

O fusível de lâmina da campainha queima. A bobina puxa cerca de 1,5 A. O que está errado?

## hint:blade-fuse-small

Compare a corrente da bobina com a capacidade do fusível.

## explain:blade-fuse-small

O fusível de lâmina é de 1 A, mas a bobina puxa cerca de 1,5 A. Ele queima. Coloque um fusível de lâmina de 2 A.

## question:coil-bypassed

O fusível de lâmina tem o tamanho certo, mas queima na hora. Qual Fio não devia estar ali?

## hint:coil-bypassed

Procure um Fio que pule a bobina.

## explain:coil-bypassed

Um Fio extra liga as duas pontas da bobina, então a corrente a pula. Nada sobra para limitar a corrente, e o fusível de lâmina de 2 A queima. Remova o Fio.

## question:resettable-fuse-small

O fusível rearmável da campainha dispara. A bobina puxa cerca de 0,6 A. O que está errado?

## hint:resettable-fuse-small

Compare a corrente da bobina com a capacidade do fusível.

## explain:resettable-fuse-small

O fusível rearmável é de 0,25 A, mas a bobina puxa cerca de 0,6 A, então ele dispara. Defina-o como 1 A. Ele se rearma sozinho quando a corrente some.

## question:wire-across-capacitor

O fusível rearmável dispara na hora. Qual Fio não devia estar ali?

## hint:wire-across-capacitor

Olhe as pernas do capacitor X2 na protoboard.

## explain:wire-across-capacitor

Um Fio extra liga as duas pernas do capacitor X2, pondo em curto o lado de 12 V do transformador. Uma corrente grande passa pelo fusível. Remova o Fio.
