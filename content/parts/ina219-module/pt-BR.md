<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **INA219** mede corrente e tensão e envia as duas a uma placa por I2C. A corrente entra em **VIN+**, passa por um resistor shunt de 0,1 Ω e sai em **VIN−**. O chip mede a minúscula tensão sobre o shunt e calcula a corrente a partir dela.

Ele também mede a tensão em VIN−, então consegue calcular a potência também. Lê até 3,2 A e 26 V. Jumpers de solda definem seu endereço como 0x40, 0x41, 0x44 ou 0x45.

É usado para ver quanto puxa um motor, uma fita de LED ou um painel solar, e em monitores de bateria.
