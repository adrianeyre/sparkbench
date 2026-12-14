## title

Digitar em um teclado

## summary

Um teclado 4×4 são dezesseis teclas em uma grade. Uma placa varre as linhas e colunas para achar qual tecla você apertou.

## complete

A placa viu sua tecla e imprimiu o rótulo dela. Um teclado 4×4 tem 8 fios, não 16. Cada tecla liga um fio de linha a um fio de coluna. A placa puxa as colunas para baixo uma de cada vez e procura a linha que vai para baixo junto com ela.

## step:start-board

Uma placa de **microcontrolador**, um **teclado 4×4** e um LED verde estão ligados. Pressione **Executar** e abra o **Monitor Serial**. A placa diz “Press a key.”

## step:press-key

Selecione o **teclado** e aperte a tecla **5**. A placa imprime “Key: 5”.

## tip:start-board

Pressione **Executar** e abra o **Monitor Serial**.

## tip:press-key

Selecione o teclado e aperte a tecla 5.

## hint:needs-keypad

O teclado está faltando. Arraste um **teclado 4×4** da gaveta **Peças** para a bancada e ligue-o à placa.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:program-silent

Pressione **Executar** e espere um momento até a placa iniciar o Programa dela.

## hint:key-not-seen

A placa não viu a tecla. Pressione **Executar**, depois selecione o teclado e aperte a tecla **5**. Confira os oito fios.

## deeper:scanning

Dezesseis teclas em dezesseis pinos esgotariam uma placa pequena. Uma grade só precisa de linhas mais colunas: 4 + 4 = 8 pinos. A biblioteca Keypad coloca uma coluna em nível baixo de cada vez. Se uma linha também lê baixo, a tecla onde elas se cruzam está apertada. Um teclado 3×4, como o de um telefone, usa o mesmo truque com 7 fios.
