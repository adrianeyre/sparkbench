## title

Flip-flops setados e zerados

## summary

Os pinos PRE e CLR de um flip-flop forçam a saída dele sem nenhum clock. Preveja o resultado.

## question:d-hct74-preset

Em um 74HCT74, a entrada PRE (pino 4) é mantida em nível baixo. Isso força Q (pino 5) a nível alto. Qual é a tensão em Q, com uma carga de 10 kΩ?

## explain:d-hct74-preset

PRE é uma entrada ativa em nível baixo: puxá-la para baixo coloca Q em nível alto, não importa o clock nem D. Q fica em cerca de 5 V.

## question:d-ls74-clear

Em um 74LS74, a entrada CLR (pino 1) é mantida em nível baixo. Isso força Q a nível baixo, então Q̄ (pino 6) vai a nível alto. Que corrente flui em uma carga de 1 kΩ em Q̄?

## explain:d-ls74-clear

CLR é ativa em nível baixo: puxá-la para baixo zera Q, então Q̄ fica em nível alto. A saída do 74LS age como 100 Ω em série com 5 V: 5 V ÷ 1100 Ω dá cerca de 4,5 mA.

## question:jk-hct112-clear

Em um 74HCT112, a entrada CLR (pino 15) é mantida em nível baixo. Isso força Q a nível baixo, então Q̄ (pino 6) vai a nível alto. Qual é a tensão em Q̄, com uma carga de 10 kΩ?

## explain:jk-hct112-clear

CLR é ativa em nível baixo. Ela zera Q, então Q̄ fica em nível alto: cerca de 5 V.

## question:jk-ls112-preset

Em um 74LS112, a entrada PRE (pino 4) é mantida em nível baixo. Isso força Q (pino 5) a nível alto. Que corrente flui em uma carga de 1 kΩ em Q?

## explain:jk-ls112-preset

PRE é ativa em nível baixo: ela coloca Q em nível alto. A saída do 74LS age como 100 Ω em série com 5 V, então a corrente é cerca de 5 V ÷ 1100 Ω, 4,5 mA.
