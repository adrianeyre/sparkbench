<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **INA226** es un monitor de corriente y potencia. La corriente va de IN+ a IN− a través de una resistencia shunt de 0,1 Ω en la placa, y el chip mide la diminuta tensión que hay en ella (2,5 µV por cuenta). También mide la tensión en VBUS, hasta 36 V (1,25 mV por cuenta), y las multiplica para dar la potencia.

La placa tiene ocho pines: VCC, GND, SCL, SDA, ALE (alerta), VBS, IN+ e IN−. Funciona de 2,7 V a 5,5 V y responde en la dirección I2C 0x40 tal como viene; los pads de soldadura A0 y A1 eligen otras. Conecta VBS a IN− para vigilar la propia alimentación de la carga. ALE baja cuando una lectura pasa un límite que fija la placa.

Va bien para monitores de baterías, cargadores solares y para medir cuánta potencia consume un proyecto.
