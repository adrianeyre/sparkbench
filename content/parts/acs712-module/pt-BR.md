<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **ACS712** mede corrente com o efeito Hall: a corrente passa por um caminho grosso de cobre dentro do chip, e um sensor ao lado mede o campo magnético que ela cria. O caminho é isolado do resto do chip, então o circuito medido fica separado da placa.

A corrente passa pelo borne de parafuso, de **IP+** a **IP−**. A saída fica na metade da alimentação sem corrente e varia 185 mV por ampere, para cima com a corrente num sentido e para baixo no outro. Uma placa lê isso num pino analógico.

É usado para medir correntes de até 5 A em monitores de motor e de carregador.
