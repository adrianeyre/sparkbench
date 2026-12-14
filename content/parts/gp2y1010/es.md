<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **GP2Y1010** es un sensor óptico de polvo barato, en una caja negra con un agujero que la atraviesa. Dentro, un LED infrarrojo ilumina a través del agujero y un sensor de luz colocado en ángulo recoge la luz que el polvo dispersa hacia él: cuanto más polvo, más alta es la tensión en Vo.

El LED debe encenderse en destellos: pon LED en bajo, espera 0,28 ms, lee Vo con analogRead y luego deja que LED vuelva a alto, más o menos cada 10 ms. Vo está en unos 0,9 V con aire limpio y sube unos 0,5 V por cada 0,1 mg/m³ de polvo. Necesita una resistencia de 150 Ω y un condensador de 220 µF en la alimentación de su LED (V-LED), que ya llevan las placas adaptadoras habituales.

Va bien para alarmas de polvo y controles de purificadores de aire.
