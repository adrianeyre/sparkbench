## title

Escolha um sensor de luz

## summary

Um LDR deixa passar mais corrente quanto mais forte é a luz. Use qualquer LDR para fazer um LED brilhar de dia.

## complete

Seu LDR funciona como um interruptor de luz. No escuro ele tem uma resistência muito alta, então quase nenhuma corrente chega ao LED. Com luz forte, a resistência cai para algumas centenas de ohms, e o LED brilha. Um GL5516 e um GL5539 fazem o mesmo trabalho, mas o GL5539 começa com uma resistência mais alta.

## step:add-ldr

Coloque um **LDR**. Qualquer um serve: o **Sensor de luz (LDR)**, o **LDR (GL5516)** ou o **LDR (GL5539)**. Uma perna vai perto do fio vermelho e a outra perto do resistor de 330 Ω. Pressione **Executar**, depois selecione o LDR e ajuste o **Nível de luz** dele para 1 lx, como se fosse noite. O LED continua apagado.

## step:shine-light

Agora é dia. Selecione o LDR e aumente o **Nível de luz** dele para 1000 lx. O LED brilha.

## tip:shine-light

Selecione o LDR e depois deslize o **Nível de luz** para cima enquanto o Circuito executa.

## hint:needs-ldr

Arraste um **LDR** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:ldr-not-in-loop

O LDR, o resistor e o LED precisam formar um só laço do fio vermelho ao fio preto. Coloque uma perna do LDR perto do fio vermelho e a outra perto do resistor.

## hint:led-dark

O LED está aceso, mas deveria estar apagado. Selecione o LDR e ajuste o **Nível de luz** para 1 lx.

## hint:too-bright

O LED está aceso, mas deveria estar apagado. Selecione o LDR e ajuste o **Nível de luz** para 1 lx.

## hint:led-lit

A corrente do LED ainda não está certa.

## hint:still-dark

O LED continua apagado. Selecione o LDR e aumente o **Nível de luz** enquanto o Circuito executa.

## deeper:ldr-curve

Um LDR é um pedaço de material cuja resistência cai conforme mais luz libera mais portadores de carga. A queda é acentuada: dez vezes mais luz reduz a resistência em cerca de três a quatro vezes. Um GL5516 tem cerca de 7 kΩ a 10 lx. Um GL5539 tem cerca de 50 kΩ a 10 lx, então precisa de mais luz antes de o LED brilhar.
