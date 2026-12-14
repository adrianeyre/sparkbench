<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **módulo receptor laser** avisa quando um feixe de laser chega até ele.

Ligue VCC a 5 V, GND a GND e OUT a um pino da placa. OUT fica em HIGH enquanto um laser aceso está apontado para a janela dele. Vai para LOW quando o laser está desligado, apontado para outro lado, ou quando algo bloqueia o feixe.

Em Propriedades, o Ajuste Apontado para um laser diz se um laser aponta para ele. Na Bancada, marque Feixe bloqueado durante uma Execução para interromper o feixe, como faria uma mão ou um carro.
