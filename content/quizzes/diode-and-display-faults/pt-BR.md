## title

Diodos e displays com defeito

## summary

Cada circuito deveria funcionar, mas uma coisa está errada. Descubra qual.

## question:guard-1n4007

Um diodo 1N4007 protege este LED, mas o LED continua apagado. O que está errado?

## hint:guard-1n4007

Olhe a faixa do diodo. Para que lado ela deveria ficar virada?

## explain:guard-1n4007

O 1N4007 está ao contrário, então bloqueia a corrente. A faixa (o cátodo) deve ficar virada para o LED, longe da bateria.

## question:guard-bat85

Um diodo Schottky BAT85 alimenta este LED, mas o LED continua apagado. O que está errado?

## hint:guard-bat85

Um diodo Schottky ainda é um diodo. Para que lado a faixa dele está virada?

## explain:guard-bat85

O BAT85 está virado ao contrário, então bloqueia a corrente. Vire de volta e o LED acende.

## question:zener-backwards

Um diodo Zener de 5,1 V deveria manter 5,1 V para o LED, mas o LED continua apagado. O que está errado?

## hint:zener-backwards

Um Zener só mantém a tensão quando está em reverso: faixa voltada para +.

## explain:zener-backwards

O Zener está ao contrário. Em direto, age como um diodo comum e mantém só 0,7 V, pouco demais para o LED. Em reverso, mantém 5,1 V.

## question:anode-common-to-minus

O segmento a de um display de ânodo comum e um LED estão em série, e os dois deveriam brilhar, mas continuam apagados. O que está errado?

## hint:anode-common-to-minus

Para onde deveria ir a perna comum de um display de ânodo comum?

## explain:anode-common-to-minus

A perna comum está em −, mas um display de ânodo comum precisa dela em +. Aí cada segmento acende quando é puxado para − pelo resistor dele.

## question:rgb-common-to-minus

A perna vermelha de um LED RGB de ânodo comum e um LED estão em série, e os dois deveriam brilhar, mas continuam apagados. O que está errado?

## hint:rgb-common-to-minus

Para onde deveria ir a perna comum de um LED RGB de ânodo comum?

## explain:rgb-common-to-minus

A perna comum está em −, mas um LED de ânodo comum precisa dela em +. Com as duas pontas em −, nenhuma corrente consegue passar.

## question:bar-loose

Um segmento de um gráfico de barras e um LED estão em série, e os dois deveriam brilhar, mas continuam apagados. O que está errado?

## hint:bar-loose

Confira se cada perna do segmento aceso divide a coluna com um Fio.

## explain:bar-loose

A perna do cátodo do segmento está em uma coluna só dela. Nada a liga ao LED, então nenhuma corrente passa pelo segmento.

## question:bridge-ac-open

Uma ponte retificadora deveria acender o LED, mas o LED continua apagado. O que está errado?

## hint:bridge-ac-open

Olhe as duas pernas ~ da ponte.

## explain:bridge-ac-open

Uma perna ~ da ponte não está ligada à alimentação. A ponte precisa das duas pernas ~ conectadas, senão nenhuma corrente passa por ela.
