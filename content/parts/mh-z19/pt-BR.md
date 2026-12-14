<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MH-Z19** mede o gás carbônico (CO₂) com luz infravermelha (NDIR): o CO₂ absorve uma cor do infravermelho, então quanto menos dessa luz atravessa a sua câmara dourada, mais CO₂ existe. Ele lê de 400 a 5000 ppm. O ar fresco lá fora tem cerca de 420 ppm; uma sala de aula abafada pode passar de 1500.

Ele responde a comandos de 9 bytes pela serial a 9600 baud (níveis de 3,3 V, então funciona com placas de 5 V e de 3,3 V) e também dá o nível em PWM: ALTO por 2 ms mais 1 ms para cada 5 ppm, a cada ciclo de 1004 ms, lido com pulseIn. Ele precisa de 5 V e se aquece por cerca de um minuto, lendo 400 ppm até lá. Segurar HD em BAIXO por 7 segundos define o nível atual como 400 ppm.

Serve para medidores de CO₂ que avisam uma sala quando abrir uma janela.
