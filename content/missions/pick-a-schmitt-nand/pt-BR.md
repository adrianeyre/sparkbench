## title

Escolha uma NAND Schmitt

## summary

Um pisca-pisca com NAND Schmitt que só funciona enquanto a chave está ligada.

## complete

A chave é a habilitação da porta. Com ela ligada, a NAND age como inversora e o pisca-pisca funciona. Com ela desligada, a saída fica em nível alto e o LED fica apagado. O 74HC132 e o CD4093 funcionam assim.

## step:add-chip

Uma **chave alavanca** e seu resistor de 10 kΩ estão prontos. Coloque um chip de **porta NAND Schmitt** atravessando o vão central, perto da chave. Qualquer um serve: um 74HC132 ou um CD4093.

## step:add-timing

Coloque um **resistor** de 47 kΩ da saída da porta até a segunda entrada dela. Coloque um **capacitor** de 10 µF dessa entrada até o lado −, com a perna + na entrada. Coloque um **LED** azul e um **resistor** de 330 Ω do lado + até a saída. Selecione a chave e marque **Chave ligada**. Pressione **Executar**.

## hint:needs-gate

Arraste o chip NAND Schmitt da gaveta **Peças** para o vão central.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:needs-resistor

Arraste os resistores da gaveta **Peças**.

## hint:needs-capacitor

Arraste um capacitor da gaveta **Peças**.

## hint:needs-led

Arraste um LED da gaveta **Peças**.

## hint:keep-running

Deixe executando por alguns segundos para ver piscar.

## hint:never-on

O LED não acendeu. **Chave ligada** está marcada, e o LED está virado para o lado certo?

## hint:never-off

O LED fica aceso. Verifique se o resistor e o capacitor estão em 47 kΩ e 10 µF.

## deeper:enable

Uma porta NAND com uma entrada mantida em nível alto age como uma porta NOT. Com essa entrada em nível baixo, a saída fica presa em nível alto. Então a segunda entrada é uma **habilitação**: ela deixa o clock funcionar, ou o para.
