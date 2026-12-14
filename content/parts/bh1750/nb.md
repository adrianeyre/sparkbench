<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BH1750** er en lysmåler på en brikke. Den måler hvor sterkt lyset er i lux, fra 1 lux i et mørkt rom til 65535 lux i sterk sol, og sender tallet til et kort over I2C. I høyoppløst modus leser den i steg på 1 lux (eller 0,5 lux i den finere modusen); den raskere lavoppløste modusen leser i steg på 4 lux.

Den sitter på et lite blått kort med en pinnerekke på fem pinner: VCC, GND, SCL, SDA og ADDR. Den bitte lille svarte sensoren sitter nær den andre kanten. La ADDR stå åpen eller lav, så svarer den på adresse 0x23; sett ADDR høy, så svarer den på 0x5C, slik at to kan dele én buss.

Den passer til automatiske lamper, skjermer som dimmes i mørket, og plante- eller værloggere som trenger ekte lux, ikke bare «lyst» eller «mørkt».
