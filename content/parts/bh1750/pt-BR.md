<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **BH1750** é um medidor de luz num chip. Ele mede o quanto a luz é intensa em lux, de 1 lux num quarto escuro até 65535 lux em sol forte, e envia o número a uma placa por I2C. No modo de alta resolução, lê em passos de 1 lux (ou 0,5 lux no modo mais fino); o modo mais rápido, de baixa resolução, lê em passos de 4 lux.

Fica numa pequena placa azul com uma fileira de cinco pinos: VCC, GND, SCL, SDA e ADDR. O minúsculo sensor preto fica perto da borda mais distante. Deixe ADDR solto ou em nível baixo e ele responde no endereço 0x23; ligue ADDR em nível alto e ele responde em 0x5C, então dois podem dividir um barramento.

Serve para lâmpadas automáticas, telas que escurecem no escuro e registradores de plantas ou de clima que precisam de lux de verdade, e não só de "claro" ou "escuro".
