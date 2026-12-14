<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MLX90614** es un termómetro infrarrojo: mide la temperatura de aquello a lo que apunta sin tocarlo, de −70 a 380 °C, y también su propia temperatura (la de la habitación). Mira por una ventanita en la parte de arriba de su cápsula metálica redonda, con un campo de visión de unos 90°, así que acércate a los objetos pequeños.

Va en una pequeña placa (a menudo marcada GY-906) con cuatro pines: VIN, GND, SCL y SDA. Habla I2C en la dirección 0x5A, usando mensajes SMBus con un byte de comprobación (PEC) al final. Las lecturas están listas un cuarto de segundo después de encenderse.

Va bien para termómetros de frente, para comprobar una taza o un radiador y para encontrar puntos calientes en un circuito.
