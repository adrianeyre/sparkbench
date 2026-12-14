## title

Escolha um relé

## summary

Um relé é uma chave acionada por um ímã. A bobina dele precisa da tensão certa: 3, 5, 12 ou 24 V.

## complete

A bobina fez o relé estalar, e os contatos acenderam o LED. Um relé de 3 V, 5 V, 12 V ou 24 V funciona, mas cada um precisa de uma fonte que combine com a bobina. A bobina e os contatos não estão ligados, então um circuito pequeno pode comandar outro diferente.

## step:add-relay

Um LED verde com um resistor de 1 kΩ está na placa. Adicione um **relé**. O pino **C1** vai junto ao fio vermelho e o pino **C2** junto ao fio preto. O pino **COM** vai junto ao fio vermelho, e o pino **NO** ao resistor. Use o **relé de 12 V**, ou outro: **3 V**, **5 V** ou **24 V**.

## step:match-coil

Selecione a **Fonte CC** e ajuste a **Tensão** dela para combinar com a bobina do relé: 12 V para o relé de 12 V. Pressione **Executar**. O relé estala e o LED acende.

## tip:match-coil

Selecione a **Fonte CC** e ajuste a **Tensão** dela para combinar com a bobina do relé. Pressione **Executar**.

## hint:needs-relay

Arraste um relé da gaveta **Peças** para a placa.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:coil1-not-to-plus

O pino C1 do relé precisa estar na mesma coluna que o fio vermelho.

## hint:coil2-not-to-minus

O pino C2 do relé precisa estar na mesma coluna que o fio preto.

## hint:com-not-to-plus

O pino COM do relé precisa estar na mesma coluna que o fio vermelho.

## hint:no-not-to-lamp

O pino NO do relé precisa estar na mesma coluna que a perna livre do resistor.

## hint:coil-current

A corrente da bobina ainda não está certa.

## hint:coil-weak

Quase nenhuma corrente passa pela bobina. A bobina está entre os fios vermelho e preto?

## hint:lamp-current

A corrente do LED ainda não está certa.

## hint:lamp-dark

O LED está apagado, então o relé não estalou. Ajuste a tensão da **Fonte CC** para combinar com a bobina do relé.

## deeper:coil-voltages

A bobina de um relé funciona como um resistor. A bobina de um relé de 5 V é de cerca de 70 Ω, então puxa cerca de 70 mA a 5 V. Uma bobina de 12 V é de cerca de 400 Ω e puxa 30 mA. Uma bobina de 24 V é de cerca de 1600 Ω e puxa 15 mA. Um relé precisa de cerca de três quartos da tensão da bobina para atracar, e solta em cerca de um décimo.
