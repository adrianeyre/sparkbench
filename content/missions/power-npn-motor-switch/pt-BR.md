## title

Chave de motor com transistor de potência

## summary

Um transistor NPN de potência consegue levar a corrente de que um motor precisa. Use um para fazer um motor funcionar.

## complete

Seu motor funciona. Uma corrente pequena pelo resistor de base deixa uma corrente muito maior fluir pelo motor. Um TIP31C, um TIP41C, um MJE3055 ou um BD139 fariam esse trabalho. O diodo segura o pico que o motor faz quando para.

## step:add-transistor

Adicione um **transistor NPN de potência**. Um **TIP31C** é um bom começo. Um **TIP41C**, **MJE3055** ou **BD139** também serve. O emissor (E) vai ao fio preto. A base (B) vai perto do resistor de 470 Ω. O coletor (C) vai perto da perna inferior do motor.

## step:add-button

Adicione um **botão de pressão** do fio vermelho até o resistor de 470 Ω. Pressione **Executar** e segure com **Pressionar e segurar**. O motor gira.

## hint:needs-transistor

Arraste um transistor NPN de potência da gaveta **Peças**. Um TIP31C é uma boa escolha.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:emitter-not-to-minus

O emissor (E) precisa dividir coluna com o fio preto, para ficar ligado ao −.

## hint:base-not-to-resistor

A base (B, a perna do meio) precisa dividir coluna com o resistor de 470 Ω.

## hint:collector-not-to-motor

O coletor (C) precisa dividir coluna com a perna inferior do motor.

## hint:needs-button

Arraste um botão de pressão da gaveta **Peças**.

## hint:motor-current

A corrente do motor ainda não está certa.

## hint:motor-off

O motor não está funcionando. Segure o botão com **Pressionar e segurar**. Confira se o botão liga o fio vermelho ao resistor de 470 Ω.

## deeper:tab

Transistores de potência têm uma aba de metal. Ela leva o calor embora. Um motor pode puxar um ampère ou mais, e um transistor TO-92 pequeno queimaria. Um TIP31C aguenta 3 A, um TIP41C 6 A e um MJE3055 10 A.
