## title

Chutador de pinball

## summary

Um botão e um transistor acionam um solenoide de 5 V, como o chutador de uma máquina de pinball. Um diodo mantém o transistor seguro.

## complete

O solenoide é uma bobina com um êmbolo de metal. A corrente na bobina puxa o êmbolo para dentro com um clique. Quando você solta, a bobina chuta um pico de tensão. O diodo dá a esse pico um caminho em volta da bobina, então o transistor não se danifica.

## step:add-solenoid

Adicione um **solenoide**. Um de **5 V** serve para esta bateria. Uma perna fica perto do fio vermelho. A outra fica perto do coletor (C) do transistor. Pressione **Executar**, selecione o botão e use **Pressionar e segurar**: o solenoide é puxado para dentro.

## step:add-flyback

Adicione um **diodo** em paralelo com o solenoide, com a listra voltada para o fio vermelho. Ele captura o pico quando o solenoide solta.

## hint:needs-solenoid

Arraste um **solenoide** da gaveta **Peças**.

## hint:solenoid-not-to-plus

Uma perna do solenoide precisa dividir coluna com o fio vermelho.

## hint:solenoid-not-on-collector

A outra perna do solenoide precisa dividir coluna com o coletor (C) do transistor.

## hint:solenoid-current

O solenoide ainda não está recebendo a corrente certa.

## hint:solenoid-off

O solenoide está parado. Selecione o botão e use **Pressionar e segurar**.

## hint:diode-not-on-coil

A ponta lisa do diodo precisa se unir à perna do solenoide perto do transistor.

## hint:diode-not-to-plus

A ponta listrada do diodo precisa chegar ao fio vermelho.

## deeper:plunger-force

A força de puxar de um solenoide cresce com a corrente e com o número de voltas de fio. Um solenoide de 5 V como este consome cerca de 200 mA. Um de 12 V tem mais voltas de fio mais fino, então puxa com mais força a partir de uma alimentação maior.
