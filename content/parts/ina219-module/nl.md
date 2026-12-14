<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **INA219** meet stroom en spanning en stuurt beide via I2C naar een board. De stroom gaat naar binnen bij **VIN+**, door een shuntweerstand van 0,1 Ω en komt eruit bij **VIN−**. De chip meet de kleine spanning over de shunt en rekent de stroom daaruit uit.

Hij meet ook de spanning op VIN−, dus hij kan ook het vermogen uitrekenen. Hij leest tot 3,2 A en 26 V. Soldeerbruggetjes stellen zijn adres in op 0x40, 0x41, 0x44 of 0x45.

Hij wordt gebruikt om te zien wat een motor, een ledstrip of een zonnepaneel verbruikt, en in batterijmonitors.
