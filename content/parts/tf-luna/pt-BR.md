<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **TF-Luna** é um pequeno lidar: ele envia pulsos de luz infravermelha invisível e mede o tempo até eles voltarem para medir distâncias de **0,2 a 8 m**, 100 vezes por segundo. Ele também informa o quão forte foi o reflexo e a sua própria temperatura.

Seu cabo de seis vias tem 5V, RXD/SDA, TXD/SCL, GND, CONFIG e MUX. Ele funciona de 3,7 V a 5,2 V, mas as suas linhas de sinal são de 3,3 V. Com CONFIG solto, ele envia um quadro de 9 bytes em TXD a 115200 baud (que começa com 0x59 0x59). Com CONFIG ligado a GND, ele vira um dispositivo I2C no endereço 0x10; ele não tem pull-ups próprios, então o barramento precisa deles.

Serve para sensores de estacionamento, drones que mantêm a altura e robôs que fazem o mapa de uma sala. Num robô na Arena, ele mede a distância real à frente.
