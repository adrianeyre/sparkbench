<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **fonte de alta tensão para nixie** é um pequeno conversor elevador. Ela recebe de 9 a 16 V de uma fonte comum e transforma isso em cerca de **170 V** DC, que os tubos nixie precisam para brilhar. Um pequeno trimpot ajusta a saída entre 140 e 200 V.

Ligue VIN e GND à sua fonte de 12 V, e HV ao resistor do ânodo do tubo. A entrada puxa mais corrente do que a saída fornece, porque o conversor aumenta a tensão: a potência que entra é a potência que sai, mais um pouco perdido como calor.

Ela só consegue dar alguns miliampères, mas isso é bastante para uma fileira de tubos.

**Segurança:** 170 V podem dar um choque doloroso e perigoso, e o seu capacitor continua carregado por um tempo depois que você desliga. Na vida real, nunca toque no pino HV enquanto ele está ligado.

É usada para alimentar tubos nixie.
