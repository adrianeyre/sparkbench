<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **sonda e placa de pH** mede o quanto a água é ácida ou alcalina. A sonda é um eletrodo de vidro num cabo até um conector BNC; a placa transforma a tensão minúscula dela numa que uma placa consegue ler em PO: cerca de 2,5 V em pH 7 (neutro), 0,18 V a mais para cada unidade de pH mais ácida e 0,18 V a menos para cada unidade mais alcalina, com alimentação de 5 V.

Seus seis Pinos são TO, DO, PO, G, G e V+. Ligue V+ a 5 V, um G ao terra e PO a um Pino analógico; calcule o pH como 7 + (2,5 − volts) ÷ 0,18. TO dá uma tensão de um termistor que sobe quando a água esquenta, e DO vai para ALTO quando o pH chega ao limite que você ajusta no trimpot da placa (a Configuração **Limite de pH**).

Ajuste o **pH** (0–14) e a **Temperatura** da água enquanto uma Execução está rodando. Sondas de verdade precisam ser calibradas em soluções tampão; aqui a curva é exata.
