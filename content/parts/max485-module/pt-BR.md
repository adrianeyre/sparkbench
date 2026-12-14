<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **módulo MAX485** transforma a porta serial de uma placa em **RS-485**: um único par de fios trançados, A e B, que consegue levar bytes por centenas de metros até muitas placas. Ele é half duplex, então só um módulo pode falar de cada vez. Coloque **DE** (ativar o transmissor) em HIGH para falar e puxe **RE** para LOW para ouvir; a maioria das pessoas liga DE e RE a um único pino da placa, em HIGH enquanto envia e em LOW no resto do tempo. Espere os bytes saírem (`Serial.flush()`) antes de baixar DE, senão o final da mensagem se perde.

**DI** recebe o TX da placa e **RO** passa o que ouve para o RX da placa. Ligue o **A** de cada módulo ao A e o **B** ao B: trocados, nada passa. Um barramento longo precisa de um **terminador de 120 Ω** entre A e B em cada ponta. O módulo já vem com um; desligue **Terminador de 120 Ω instalado** em qualquer módulo no meio de um barramento.

Ele funciona com **5 V**; o DI dele lê sem problema o TX de uma placa de 3,3 V. Serve para ligações seriais longas entre placas, sensores Modbus e máquinas em fábricas e estufas.
