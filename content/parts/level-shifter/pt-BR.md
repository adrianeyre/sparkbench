<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **conversor de nível** permite que a lógica de 5 V e a de 3,3 V conversem com segurança. Este tem quatro canais, e os sinais podem passar nos dois sentidos.

É uma placa pequena com um lado de baixa tensão (LV) e um de alta tensão (HV). Ligue LV a 3,3 V, HV a 5 V e o terra aos dois. Cada canal usa um transistor com um resistor de pull-up de cada lado, então cada lado fica em repouso na sua própria alimentação.

Use sempre que uma placa de 5 V e uma de 3,3 V precisarem trocar sinais, para que os 5 V nunca cheguem aos pinos de 3,3 V.
