## title

Acionar um solenoide com um chip

## summary

Um ULN2803 tem oito chaves de transistor e os diodos que as protegem. Uma entrada puxa um solenoide de 12 V.

## complete

Você segurou o botão e o solenoide puxou. O ULN2803 é um arranjo de oito chaves Darlington. Cada uma pode puxar uma carga grande para o trilho −. O pino COM liga diodos embutidos a +, então o pico de tensão do solenoide ao desligar é capturado. Você não precisou de nenhum diodo extra.

## step:add-driver

Adicione um **chip driver ULN2803**. Coloque-o sobre o vão central. O Pino 1 vai junto ao resistor de 10 kΩ. O Pino 9 vai junto ao fio preto. O pino COM, o Pino 10, vai junto ao fio vermelho.

## step:add-solenoid

Adicione um **solenoide**. Um de **12 V** é o certo para esta fonte. Uma perna vai junto ao fio vermelho. A outra vai ao Pino 18 do chip. Pressione **Executar**, selecione o botão e use **Pressionar e segurar**: o solenoide puxa.

## hint:needs-driver

Arraste um **driver ULN2803** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:input-not-on-resistor

O Pino 1 precisa estar na mesma coluna que o resistor de 10 kΩ.

## hint:ground-not-low

O Pino 9 precisa estar na mesma coluna que o fio preto.

## hint:com-not-high

O Pino 10 (COM) precisa estar na mesma coluna que o fio vermelho.

## hint:needs-solenoid

Arraste um **solenoide** da gaveta **Peças**.

## hint:solenoid-not-to-plus

Uma perna do solenoide precisa estar na mesma coluna que o fio vermelho.

## hint:solenoid-not-on-chip

A outra perna do solenoide precisa estar na mesma coluna que o Pino 18 do chip.

## hint:solenoid-current

O solenoide ainda não recebe a corrente certa.

## hint:solenoid-off

O solenoide está parado. Selecione o botão e use **Pressionar e segurar**. Confira se o Pino 9 e o Pino 10 do chip estão ligados.

## deeper:arrays-of-switches

O ULN2003 tem sete dessas chaves e o ULN2803 tem oito. Use uma para uma carga grande, ou todas para uma fileira de cargas: relés, lâmpadas ou as bobinas de um motor de passo. Cada saída pode drenar cerca de 500 mA.
