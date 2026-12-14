## title

Silenciar uma campainha

## summary

Coloque um capacitor de segurança X2 no lado de 12 V de um transformador de campainha.

## complete

O capacitor X2 fica no lado de 12 V do transformador. Ele deixa passar só alguns miliamperes, então a campainha não muda. Os de verdade absorvem ruído elétrico. Nunca trabalhe com a rede elétrica de verdade: isto é uma simulação.

## step:add-the-capacitor

Adicione um **capacitor de segurança X2** na protoboard. Ligue uma perna ao S1 do transformador e a outra perna ao S2 dele. Ajuste a capacitância para 1 µF.

## step:run-it

Pressione **Executar**. A campainha puxa como antes. Uma pequena corrente também passa pelo capacitor.

## tip:add-the-capacitor

Ligue do transformador a um furo na mesma coluna de cada perna do capacitor.

## tip:run-it

Pressione Executar e deixe rodando.

## hint:no-capacitor

Adicione um capacitor de segurança X2 à protoboard e ajuste para 1 µF.

## hint:across-secondary

Ligue uma perna ao S1 do transformador e a outra perna ao S2 dele.

## hint:bell-silent

A bobina não está puxando corrente. O circuito está em execução?

## hint:capacitor-idle

O capacitor ainda não carrega corrente. Confira os Fios dele e depois execute.

## deeper:x2-rating

Capacitores X2 são feitos para falhar com segurança na rede elétrica: se um romper, ele abre em vez de pegar fogo. Eles são especificados para 275 V CA. Aqui ele fica em 12 V, onde um capacitor de 1 µF deixa passar cerca de 4 mA, porque a corrente é 2π vezes a frequência, vezes a capacitância, vezes a tensão.
