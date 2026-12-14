<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **INMP441** é um microfone MEMS digital numa pequena placa redonda. Em vez de uma tensão, ele envia amostras de som de 24 bits para uma placa pelo barramento I2S: a placa controla SCK (o relógio dos bits) e WS (qual canal, esquerdo ou direito), e o microfone responde em SD.

Seus Pinos são L/R, WS, SCK, SD, VDD e GND. Com L/R em GND (ou solto), ele envia no canal esquerdo; com L/R em VDD, no direito. Ele funciona só com 1,8–3,3 V: 5 V o estraga. Leia-o com a biblioteca I2S em C ou com machine.I2S em MicroPython, numa placa com I2S como o ESP32.

Ajuste o **Nível do som** (dB) e a **Altura do som** durante uma Execução: uma leitura das amostras os mostra. O simulador nunca usa o microfone do seu computador.
