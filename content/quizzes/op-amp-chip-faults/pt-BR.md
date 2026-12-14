## title

Defeitos em chips de amplificadores operacionais

## summary

Cada amplificador operacional deveria acender um LED. Encontre o único erro em cada circuito.

## question:tl072-unpowered

O LED continua apagado. Qual fio está no lugar errado?

## hint:tl072-unpowered

O pino 8 do chip é a alimentação dele. Siga o fio dele.

## explain:tl072-unpowered

O fio para o pino 8 está uma coluna ao lado, então o TL072 não tem energia e a saída dele fica em 0 V.

## question:ne5532-led-backwards

A saída do NE5532 está em nível alto, mas o LED continua apagado. O que está errado?

## hint:ne5532-led-backwards

Verifique para que lado o LED está voltado.

## explain:ne5532-led-backwards

O LED está ao contrário, então bloqueia a corrente da saída.

## question:mcp6002-ground

O LED continua apagado. Qual fio vai para o trilho errado?

## hint:mcp6002-ground

O pino 4 do chip precisa ir a −.

## explain:mcp6002-ground

O fio do pino 4 vai ao trilho +. Os dois pinos de alimentação estão em +, então o MCP6002 não tem energia.

## question:lm2904-reference

O LM2904 nunca acende o LED. Qual peça tem o ajuste errado?

## hint:lm2904-reference

A entrada − precisa ficar abaixo da entrada +, que está em cerca de 4,1 V.

## explain:lm2904-reference

O botão está girado no máximo, então a entrada − fica perto de 4,75 V. Isso está acima da entrada + em 4,1 V, então a saída continua em nível baixo.

## question:tl071-follower-loose

O LED do seguidor TL071 continua apagado. Qual peça está no lugar errado?

## hint:tl071-follower-loose

Verifique se cada perna do resistor do LED divide fileira com alguma coisa.

## explain:tl071-follower-loose

Uma perna do resistor do LED está numa fileira só dela, então a saída não consegue chegar ao LED.
