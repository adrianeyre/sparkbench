<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Esta **bússola estilo QMC5883L** é um magnetômetro de três eixos. Ela mede o campo magnético da Terra e, a partir dos dois componentes horizontais, uma placa consegue calcular para onde o módulo está virado: seu rumo, de 0° (norte) passando por 90° (leste).

Fica numa pequena placa com um conector de cinco pinos: VCC, GND, SCL, SDA e DRDY. Responde no endereço I2C 0x0D, tem regulador e pull-ups próprios, então funciona com 3,3 V ou 5 V, e DRDY vai a nível alto enquanto há uma leitura nova pronta. Placas mais antigas trazem o HMC5883L, que responde em 0x1E com um mapa de registradores diferente; a maioria dos módulos vendidos hoje traz o QMC5883L.

Segure-o na horizontal com a seta X apontando para onde você quer saber o rumo. Motores, ímãs e aço por perto o atrapalham. Serve para rumo de robôs, bússolas digitais e para achar o norte.
