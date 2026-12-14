## title

Ler a corrente de um motor com um ACS712

## summary

Um ACS712 conduz a corrente de uma carga e dá uma tensão que a acompanha. Uma placa lê essa tensão e calcula a corrente.

## complete

Seu medidor de corrente funciona. Toda a corrente do motor passa pelo ACS712. O pino OUT dele fica em repouso na metade da alimentação, 2,5 V, e se move 185 mV para cada ampère. A placa lê OUT no pino A0 e calcula os miliampères.

## step:add-motor

O **sensor de corrente ACS712** já está na Bancada, ligado à placa. O IP+ dele está no fio vermelho e o IP− espera uma carga. Coloque um **motor CC**. A perna + dele vai na coluna onde termina o Fio IP− do ACS712. A perna − vai junto do fio preto.

## step:run-motor

Aperte **Executar** e abra o **Monitor Serial**. O motor parte e a placa imprime a corrente dele em miliampères.

## tip:run-motor

Aperte **Executar** e abra o **Monitor Serial**.

## hint:needs-motor

Arraste um **motor CC** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Tire o Fio que liga os dois.

## hint:motor-not-on-ipm

A perna + do motor deve dividir a coluna com a ponta do Fio IP− do ACS712.

## hint:motor-not-to-minus

A perna − do motor deve dividir a coluna com o fio preto.

## hint:out-not-on-a0

O Fio OUT do ACS712 deve chegar ao pino **A0** da placa. Ele já está ligado: não o mova.

## hint:no-reading

A placa não imprimiu nenhuma leitura. Aperte **Executar** e confira se o motor está no lugar.

## hint:motor-turns

A corrente do motor ainda não está certa.

## hint:motor-not-fed

Nenhuma corrente chega ao motor. Confira se as duas pernas estão nas colunas certas.

## deeper:half-supply

O sensor mede corrente nos dois sentidos, então a corrente zero fica no meio da faixa: 2,5 V. Uma peça de 5 A se move 185 mV para cada ampère, de cerca de 1,6 V em −5 A até 3,4 V em +5 A. Uma placa com leitor de 10 bits vê passos de cerca de 26 mA.
