<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **sensor de pulso** es un pequeño disco redondo con un LED verde y un sensor de luz uno al lado del otro. Aprieta la yema de un dedo sobre él y la luz verde entra en la piel; con cada latido, la sangre del dedo se hincha un poco y absorbe más luz, así que vuelve menos al sensor.

Su cable de señal (S) da una tensión analógica que se queda en la mitad de la alimentación sin nada encima, y sube y baja alrededor de un tercio de la alimentación cuando hay un dedo: una subida rápida en cada latido, una bajada más lenta y un pequeño bulto (la muesca dícrota) cuando se cierra la válvula del corazón. Se conecta con tres cables: S, + (de 3 a 5 V) y −. Lee S con analogRead unas 50 veces por segundo y cuenta los picos para calcular los latidos por minuto.

Va bien para monitores de frecuencia cardíaca y proyectos de ejercicio. Es solo para aprender, no para uso médico.
