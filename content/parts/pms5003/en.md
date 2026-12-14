<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **PMS5003** counts the particles in the air. A small fan draws air through its metal box past a laser, and a light sensor counts the flashes as specks of dust, smoke and pollen drift through. From the counts it works out PM1.0, PM2.5 and PM10: the mass of particles smaller than 1, 2.5 and 10 thousandths of a millimetre in each cubic metre (µg/m³).

It sends a 32-byte message over serial at 9600 baud once a second (active mode), or when asked (passive mode). Its fan needs 5 V, but its serial pins use 3.3 V. SET low puts it to sleep; RESET low restarts it. After power-up or waking, the fan takes about 30 seconds to settle before readings are right.

It suits air quality monitors that warn about smoke, pollen or traffic fumes.
