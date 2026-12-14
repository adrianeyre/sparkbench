## title

Defeitos em chips temporizadores

## summary

Cada chip temporizador deveria fazer um LED piscar. Encontre o erro em cada circuito.

## question:icm7555-reset

O LED nunca pisca. Qual fio vai para o trilho errado?

## hint:icm7555-reset

O pino 4 (reset) precisa ser mantido em nível alto para o temporizador funcionar.

## explain:icm7555-reset

O fio do pino 4 vai ao trilho −. Um reset em nível baixo para o ICM7555, e a saída dele fica em nível baixo.

## question:tlc555-no-power

O LED nunca pisca. Qual fio está no lugar errado?

## hint:tlc555-no-power

O pino 8 é a alimentação do chip. Siga o fio dele.

## explain:tlc555-no-power

O fio para o pino 8 está uma coluna ao lado, então o TLC555 não tem energia.

## question:lmc555-led-backwards

O LMC555 funciona, mas o LED nunca acende. O que está errado?

## hint:lmc555-led-backwards

Verifique para que lado o LED está voltado.

## explain:lmc555-led-backwards

O LED está ao contrário, então bloqueia a corrente da saída.

## question:icm7556-second-reset

O LED verde pisca, mas o vermelho nunca. Qual fio vai para o trilho errado?

## hint:icm7556-second-reset

Cada temporizador tem o próprio pino de reset: 4 e 10.

## explain:icm7556-second-reset

O pino 10 está ligado a −, então o segundo temporizador do ICM7556 fica preso em reset. O primeiro temporizador continua funcionando.

## question:icm7556-no-power

Nenhum dos dois LEDs pisca. Qual fio está no lugar errado?

## hint:icm7556-no-power

O pino 14 é a alimentação do chip.

## explain:icm7556-no-power

O fio para o pino 14 está uma coluna ao lado, então nenhum dos dois temporizadores tem energia.
