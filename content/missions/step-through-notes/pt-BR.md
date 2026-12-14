## title

Passe por notas, passo a passo

## summary

Um sequenciador de passos toca a próxima de oito notas a cada tique de um relógio. Um 555 lento faz os tiques.

## complete

O sequenciador toca uma nota nova a cada tique. Cada borda de subida em CLK o avança um passo, e depois de oito ele recomeça. O 555 define a velocidade: um relógio mais lento toca uma melodia mais lenta. Mude o **Padrão** para ouvir uma linha de baixo.

## step:add-sequencer

Um relógio 555 está pronto e faz tique umas quatro vezes por segundo. Adicione um **sequenciador de passos**. A perna VCC vai ao fio vermelho e a perna GND ao fio preto. A perna CLK vai à saída do 555, pino 3.

## step:run-it

Pressione **Executar**. Cada tique toca a próxima nota. Depois selecione o sequenciador e defina o **Padrão** como Linha de baixo.

## tip:run-it

Pressione **Executar**, depois selecione o sequenciador e defina o **Padrão** como Linha de baixo.

## hint:needs-sequencer

Arraste um **sequenciador de passos** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:sequencer-power

A perna VCC do sequenciador deve dividir a coluna com o fio vermelho.

## hint:sequencer-ground

A perna GND do sequenciador deve dividir a coluna com o fio preto.

## hint:clock-not-on-output

A perna CLK deve dividir a coluna com a saída do 555, pino 3.

## hint:needs-bassline

Selecione o sequenciador e defina o **Padrão** como Linha de baixo.

## hint:keep-running

Deixe o Circuito rodando um pouco mais.

## hint:no-sound

O relógio nunca fica alto. Confira se a perna CLK do sequenciador está no pino 3.

## hint:stuck-on

O relógio nunca fica baixo. Deixe o Circuito rodando um pouco mais.

## deeper:tempo-from-the-clock

O relógio 555 funciona a cerca de

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Então o sequenciador toca cerca de quatro notas por segundo. Use um capacitor menor para uma melodia mais rápida.
