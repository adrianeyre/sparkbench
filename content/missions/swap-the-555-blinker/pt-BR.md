## title

Troque o pisca-pisca 555

## summary

Quatro chips 555 diferentes fazem o mesmo trabalho. Use qualquer um deles para piscar um LED.

## complete

Seu LED pisca. O temporizador carrega o capacitor pelos dois resistores, depois o descarrega por um só, e a saída muda a cada vez. Um 555, um ICM7555, um TLC555 ou um LMC555 fariam esse trabalho. Os CMOS precisam de muito menos corrente.

## step:add-timer

Dois resistores e um capacitor estão prontos para o temporizador. Adicione um **temporizador 555**. Um **555** comum é um bom começo. Um **ICM7555**, **TLC555** ou **LMC555** também serve. O pino 1 vai ao fio preto. Os pinos 4 e 8 vão ao fio vermelho. Os pinos 2 e 6 vão perto da perna + do capacitor.

## step:add-led

Adicione um **LED** do resistor de 470 Ω na saída do temporizador (pino 3) ao fio preto. A perna longa dele fica voltada para o resistor. Pressione **Executar** e veja-o piscar por alguns segundos.

## hint:needs-timer

Arraste um temporizador 555 da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:no-power

O pino 8 precisa dividir uma coluna com o fio vermelho.

## hint:no-ground

O pino 1 precisa dividir uma coluna com o fio preto.

## hint:threshold-not-on-capacitor

O pino 6 (limiar) precisa dividir uma coluna com a perna + do capacitor.

## hint:trigger-not-on-threshold

O pino 2 (gatilho) precisa estar ligado ao pino 6 (limiar) por um Fio.

## hint:needs-led

Arraste um LED da gaveta **Peças**.

## hint:led-not-on-output

O LED precisa formar uma cadeia com o resistor de 470 Ω, da saída do temporizador (pino 3) ao fio preto. A perna longa dele fica perto do resistor.

## hint:keep-running

Deixe rodando por alguns segundos para ver piscar.

## hint:never-on

O LED não acendeu. Confira se a perna longa dele está perto do resistor.

## hint:never-off

O LED fica aceso. Confira o capacitor e se os pinos 2 e 6 estão ligados.

## deeper:cmos-timers

O 555 comum é um chip bipolar. O ICM7555, o TLC555 e o LMC555 são CMOS. Eles definem os mesmos tempos, com a mesma matemática:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Aqui isso dá 1,44 ÷ (21 000 × 0,00001), cerca de 6,9 piscadas por segundo. Os chips CMOS puxam correntes minúsculas, então podem usar resistores enormes e capacitores pequenos para tempos lentos. As saídas deles também vão até a tensão de alimentação.
