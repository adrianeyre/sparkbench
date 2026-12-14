<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa estilo ESP32-CAM** é uma placa Wi-Fi ESP32 de 3,3 V com uma pequena câmera em cima. Durante uma Execução, você escolhe a imagem que fica na frente da câmera, e o seu Programa em MicroPython a lê com o módulo `camera`, por exemplo para perceber quando algo muda.

Ela tem um LED de flash branco muito forte no GPIO 4 e uma entrada para cartão microSD. A entrada do cartão usa os GPIO 2, 4 e 12 a 15, então esses pinos ficam ocupados quando um cartão está em uso. Ela não tem conector USB próprio: uma de verdade é programada por um adaptador USB-serial nos seus pinos U0T e U0R.

Use para projetos com câmera: acender uma luz quando alguém aparece, ou enviar uma mensagem por Wi-Fi. No Sparkbench, a rede é de mentirinha, dentro do seu navegador.
