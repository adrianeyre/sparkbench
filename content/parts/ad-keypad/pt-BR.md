<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **teclado AD** coloca 5 botões em um só pino analógico. Uma cadeia de resistores fica atrás dos botões, então cada botão puxa OUT para a sua própria tensão.

Sem nenhum botão apertado, OUT fica na tensão da alimentação e analogRead dá 1023. O botão 1 puxa para perto de 0. Os outros botões dão cerca de 145, 330, 505 e 740. O Programa lê OUT e confere em qual faixa a leitura está.

Se dois botões forem apertados juntos, vence o que está mais perto do começo da cadeia.

Na Bancada, aperte um botão durante uma Execução para mantê-lo pressionado.
