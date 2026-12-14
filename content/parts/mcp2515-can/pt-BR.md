<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **módulo MCP2515** coloca uma placa num **barramento CAN**, a rede que carros e máquinas usam. O controlador MCP2515 conversa com a placa por **SPI** (SCK, SI, SO, CS e INT), e um transceptor TJA1050 controla o par do barramento, **CANH** e **CANL**, no borne de parafuso.

Cada mensagem tem um identificador, e quando dois nós falam ao mesmo tempo, o identificador menor ganha sem estragar nenhuma das mensagens. Todos os outros nós confirmam uma mensagem boa, então um nó sozinho no barramento não recebe resposta.

O módulo tem um **cristal de 8 MHz** (alguns têm 16 MHz). O Programa precisa informar o mesmo cristal (`MCP_8MHZ`), senão a taxa de bits sai errada e nenhum outro nó entende. Todos os nós de um barramento precisam da mesma taxa de bits. Coloque um **terminador de 120 Ω** entre CANH e CANL em cada ponta do barramento: o **jumper J1** instala um, aqui a Configuração **Terminador de 120 Ω instalado**. Ligue CANH a CANH e CANL a CANL.

Ele precisa de **5 V** para o transceptor. Serve para diagnóstico de carros, robôs e máquinas cujos controladores dividem um único par de fios.
