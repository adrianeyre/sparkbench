## title

Falhas de alimentação

## summary

Reguladores e fontes que dão a tensão errada ou nenhuma. Encontre o erro.

## question:no-input

O LED do regulador fica apagado. Qual fio está errado?

## hint:no-input

A perna IN do regulador está ligada ao trilho +?

## explain:no-input

O fio para a perna IN do regulador não vai a lugar nenhum. Nenhuma tensão chega ao regulador, então nada sai dele.

## question:no-output

O LED fica apagado, mas a fonte está boa. Qual peça está errada?

## hint:no-output

Um regulador precisa das três pernas ligadas. Qual perna está sozinha?

## explain:no-output

A perna OUT está em uma fileira só dela, então nada a liga ao LED. O regulador funciona, mas a tensão dele nunca chega à carga.

## question:output-short

O LED fica apagado e o regulador esquenta. O que está errado?

## hint:output-short

Alguma coisa liga a saída do regulador direto ao trilho −?

## explain:output-short

Este fio liga a saída direto ao trilho −. O regulador está em curto, e esquenta tentando empurrar corrente por ele.

## question:cap-backwards

O capacitor grande na entrada do regulador incha e falha. O que está errado?

## hint:cap-backwards

Um capacitor eletrolítico tem uma perna + longa. Para que lado ele está virado?

## explain:cap-backwards

O capacitor está ao contrário. Um eletrolítico só aguenta cerca de 1 V no sentido inverso, então se danifica.

## question:supply-too-low

Este 7805 deveria dar 5 V, mas a saída está menor e o LED está fraco. Qual peça está errada?

## hint:supply-too-low

Um 7805 precisa de pelo menos 7 V na entrada. O que ele está recebendo?

## explain:supply-too-low

A fonte de bancada está em 3 V. Um 7805 precisa de uns 2 V a mais que a saída, então não consegue chegar a 5 V com isso. Aumente a fonte para 9 V ou mais.

## question:led-too-much

O LED na bateria pisca e morre. Qual peça está errada?

## hint:led-too-much

Confira o valor do resistor.

## explain:led-too-much

O resistor é de apenas 1 Ω. Aí um porta-pilhas de 6 V empurra corrente demais pelo LED, e ele queima. Cerca de 330 Ω é o certo.
