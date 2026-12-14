<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **fotodiodo BPW34** é um sensor de luz achatado com uma janela quadrada grande. A luz que cai nele cria uma pequena corrente.

Ligue-o ao contrário: o cátodo (K) ao + e o ânodo (A) por um resistor até GND. Assim sua corrente cresce com a luz. Numa sala clara, ela fica em cerca de 70 µA. Com 10 kΩ, isso dá cerca de 0,7 V sobre o resistor, que o analogRead consegue medir.

Sozinho, sem mais nada no circuito, ele gera cerca de 0,35 V em luz forte, como uma célula solar minúscula.

Na Bancada, arraste para cima ou para baixo sobre ele durante uma Execução para mudar a luz.
