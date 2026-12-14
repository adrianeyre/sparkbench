## title

Die Umdrehungen eines Motors zählen

## summary

Ein TB6612FNG treibt einen kleinen N20-Getriebemotor an. Sein Encoder sendet Impulse, damit die Platine die Umdrehungen zählen und die Drehzahl bestimmen kann.

## complete

Der N20 dreht sich, und die Platine zählt seine Encoder-Impulse. Drei Impulse sind eine Umdrehung des Motors, und 300 sind eine Umdrehung der Welle, wegen des Getriebes mit 100 zu 1. Die Platine macht aus der Zählung die Drehzahl in U/min. Umdrehungen zu zählen ist der Weg, wie ein Roboter weiß, wie weit er gefahren ist.

## step:add-driver

Setze einen **TB6612FNG-Treiber** ein. Seine Pins AIN1, AIN2, PWMA und STBY gehen an die Pins 7, 8, 5 und 9 der Platine. Sein Pin VM kommt an den roten Draht, sein VCC an 5V der Platine und seine GND-Pins an den schwarzen Draht.

## step:add-motor

Setze einen **N20-Getriebemotor mit Encoder** ein. Seine zwei Motor-Pins gehen an AO1 und AO2 des Treibers. Sein Encoder-Pin C1 geht an Pin 2 der Platine. Sein GND kommt an den schwarzen Draht und die Encoder-Versorgung an 5V der Platine. Drücke **Start**: Der Motor dreht sich, und der Serielle Monitor zeigt seine Drehzahl.

## hint:needs-driver

Ziehe einen **TB6612FNG-Treiber** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:ain1-not-on-pin

AIN1 des Treibers muss sich eine Spalte mit Pin 7 der Platine teilen.

## hint:pwma-not-on-pin

PWMA des Treibers muss sich eine Spalte mit Pin 5 der Platine teilen.

## hint:stby-not-on-pin

STBY des Treibers muss sich eine Spalte mit Pin 9 der Platine teilen.

## hint:vm-not-to-plus

VM des Treibers muss sich eine Spalte mit dem roten Draht teilen.

## hint:gnd-not-to-minus

GND des Treibers muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:needs-motor

Ziehe einen **N20-Getriebemotor mit Encoder** aus der Schublade **Bauteile**.

## hint:motor-not-on-ao1

M1 des Motors muss sich eine Spalte mit AO1 des Treibers teilen.

## hint:encoder-not-on-pin

C1 des Encoders muss sich eine Spalte mit Pin 2 der Platine teilen.

## hint:motor-current

Der Motor bekommt noch nicht den richtigen Strom.

## hint:motor-still

Der Motor dreht sich nicht. Prüfe, ob STBY verdrahtet ist: Der Treiber schläft, bis STBY auf High geht.

## deeper:standby-pin

Der TB6612FNG hat einen Standby-Pin. Auf Low gehalten, schaltet er beide Motoren ab, um Strom zu sparen. Das Programm hebt STBY an, um den Treiber aufzuwecken, deshalb stoppt ein fehlender STBY-Draht den Motor.

## deeper:why-an-encoder

Ein Motor ohne Encoder läuft, aber niemand weiß, wie weit er sich gedreht hat. Der Encoder gibt für jeden Teil einer Umdrehung einen Impuls. Zähle die Impulse, und du kennst die Umdrehungen. Zwei Encoder-Kanäle verraten dir außerdem, in welche Richtung er sich drehte.
