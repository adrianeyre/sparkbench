<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **PMS5003** cuenta las partículas del aire. Un pequeño ventilador hace pasar aire por su caja metálica delante de un láser, y un sensor de luz cuenta los destellos cuando pasan motas de polvo, humo y polen. Con esas cuentas calcula PM1.0, PM2.5 y PM10: la masa de partículas más pequeñas que 1, 2,5 y 10 milésimas de milímetro en cada metro cúbico (µg/m³).

Envía un mensaje de 32 bytes por serie a 9600 baudios una vez por segundo (modo activo), o cuando se le pide (modo pasivo). Su ventilador necesita 5 V, pero sus pines serie usan 3,3 V. SET en bajo lo pone en reposo; RESET en bajo lo reinicia. Tras encenderse o despertar, el ventilador tarda unos 30 segundos en estabilizarse antes de que las lecturas sean correctas.

Va bien para medidores de calidad del aire que avisan del humo, el polen o los gases del tráfico.
