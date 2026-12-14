<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **leitor óptico de impressão digital** fotografa um dedo através de um prisma de vidro e transforma as linhas num modelo que ele consegue comparar. Ele guarda até 127 modelos na sua própria memória e conversa com uma placa pela serial a 57600 baud, nos pacotes que a biblioteca Adafruit Fingerprint envia.

Seus fios são V+ (3,6–6 V), TX, RX, GND, WAKEUP e 3.3VT. Cruze as linhas seriais: o TX da placa no RX do leitor, e o TX do leitor no RX da placa. WAKEUP vai para ALTO enquanto há um dedo no vidro. Neste simulador, a memória começa com dois dedos cadastrados: A como #1 e B como #2.

Escolha o **Dedo no vidro** durante uma Execução: nenhum dedo, A, B, ou C, um desconhecido, até que um Programa o cadastre lendo-o duas vezes e guardando o modelo.
