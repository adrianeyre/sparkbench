<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Este **sensor de velocidad** es un sensor óptico de ranura con una rueda codificadora de 20 ranuras. Un LED infrarrojo ilumina a través de la ranura un fototransistor, y un comparador LM393 lo convierte en una señal digital limpia. Mientras la rueda gira, **OUT** se pone en alto cuando una paleta tapa la luz y en bajo cuando una ranura la deja pasar.

La placa tiene tres pines: VCC, GND y OUT, y funciona de 4,5 V a 5,5 V. La rueda da **20 pulsos por vuelta**, así que una placa que los cuente (mejor con una interrupción) puede calcular la velocidad: pulsos en un segundo ÷ 20 × 60 da las revoluciones por minuto.

Va bien para medir la velocidad y la distancia de las ruedas de un robot, la velocidad de un ventilador y para tacómetros.
