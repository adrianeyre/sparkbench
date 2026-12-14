<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **tubo nixie** é um tubo de vidro cheio de gás neônio. Lá dentro, dez catodos finos de metal, cada um dobrado no formato de um dígito de 0 a 9, ficam empilhados um atrás do outro, com um ânodo de tela fina em volta deles. Este também tem dois pontos decimais minúsculos.

Coloque cerca de **170 V** no ânodo por um resistor (10 a 15 kΩ) e puxe um catodo para 0 V: o gás em volta desse catodo brilha laranja, no formato do seu dígito. O brilho precisa de cerca de 140 V sobre ele, e o resistor define uma corrente de cerca de 2,5 mA. Sem o resistor, a corrente dispara e queima o catodo.

Uma placa não consegue chavear 170 V com os seus próprios pinos. Relógios de verdade usam um chip driver ou transistores de alta tensão para puxar cada catodo para BAIXO.

**Segurança:** 170 V podem dar um choque doloroso e perigoso. Na vida real, nunca toque no ânodo nem nos terminais do tubo enquanto ele está ligado.

É usado em relógios retrô de brilho quentinho.
