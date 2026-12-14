<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **driver de motor de passo DRV8825** funciona como o A4988: pulsos em STEP movem um motor de passo bipolar, e DIR define o sentido. Aceita até 45 V e pode dividir cada passo em 32 micropassos.

Ele cria sua própria alimentação da lógica a partir da alimentação do motor, então não tem pino VDD. M0, M1 e M2 escolhem o tamanho do micropasso, e o pino FLT vai a nível baixo se o chip desligar.

É usado onde um motor de passo precisa de mais tensão ou de um movimento mais suave.
