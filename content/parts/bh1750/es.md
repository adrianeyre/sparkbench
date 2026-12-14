<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **BH1750** es un medidor de luz en un chip. Mide lo brillante que es la luz en lux, desde 1 lux en una habitación oscura hasta 65535 lux a pleno sol, y envía el número a una placa por I2C. En modo de alta resolución lee en pasos de 1 lux (o 0,5 lux en el modo más fino); el modo rápido de baja resolución lee en pasos de 4 lux.

Va en una pequeña placa azul con una tira de cinco pines: VCC, GND, SCL, SDA y ADDR. El diminuto sensor negro está cerca del borde lejano. Si dejas ADDR al aire o en bajo, responde en la dirección 0x23; si pones ADDR en alto, responde en 0x5C, así que dos pueden compartir un bus.

Va bien para lámparas automáticas, pantallas que se atenúan en la oscuridad y registradores de plantas o de tiempo que necesitan lux reales, no solo «luz» u «oscuridad».
