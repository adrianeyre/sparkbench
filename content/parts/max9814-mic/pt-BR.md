<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **módulo de microfone MAX9814** é um microfone com controle automático de ganho (AGC): ele abaixa o próprio ganho para sons altos e aumenta para sons baixos, então a saída fica mais ou menos do mesmo tamanho. Isso é ótimo para gravar vozes, mas o torna ruim para diferenciar alto de baixo.

Seus Pinos são AR, OUT, GAIN, VDD (2,7–5,5 V) e GND. OUT descansa em 1,25 V e balança no máximo cerca de 1 V para cada lado. GAIN define o ganho máximo: solto, 60 dB; em GND, 50 dB; em VDD, 40 dB. AR define a rapidez com que o ganho muda; deixe-o solto.

Ajuste o **Nível do som** (dB) e a **Altura do som** durante uma Execução; leia OUT num Pino analógico como no MAX4466.
