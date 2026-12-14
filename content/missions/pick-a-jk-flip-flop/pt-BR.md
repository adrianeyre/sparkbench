## title

Escolha um flip-flop JK

## summary

Com J e K mantidos em alto, um flip-flop JK inverte a cada borda do clock.

## complete

Cada toque inverteu o LED: aceso, depois apagado, depois aceso de novo. Com J e K ambos em alto, o flip-flop JK alterna. O 74HCT112 e o 74LS112 têm dois desses cada um.

## step:add-chip

Um **botão de pressão** está pronto para fazer o papel de clock. Adicione um chip **flip-flop JK** atravessando o vão do meio, perto dele. Qualquer um serve: um 74HCT112 ou um 74LS112.

## step:add-led

Adicione um **resistor** de 330 Ω e um **LED** vermelho da saída Q ao lado −. Pressione **Executar**. Toque no botão uma vez com **Pressionar e segurar**. O LED acende. Toque de novo e ele apaga.

## hint:needs-chip

Arraste o chip flip-flop JK da gaveta **Peças** para o vão do meio.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:needs-led

Arraste um LED da gaveta **Peças**.

## hint:did-not-toggle

O LED está apagado. Toque no botão do clock uma vez e solte. Este chip inverte quando o clock desce, ao soltar.

## deeper:toggle

Um flip-flop JK tem duas entradas de controle. J=1, K=0 põe Q em alto. J=0, K=1 põe em baixo. J=1, K=1 o faz **alternar**. Este chip reage quando o clock cai de alto para baixo.
