## title

Servos an einem Treiberboard

## summary

Ein PCA9685 erzeugt die Impulse für bis zu 16 Servos mit nur zwei I2C-Drähten. Füge einen hinzu, dann einen Servo mit Endlosdrehung.

## complete

Das Board spricht nur über zwei Drähte mit dem PCA9685. Der PCA9685 erzeugt dann selbst die Servoimpulse. Ein normaler Servo fährt auf den Winkel, den sein Impuls vorgibt. Ein Endlos-Servo nutzt denselben Impuls als Geschwindigkeit: 1,5 ms hält ihn an, länger dreht in die eine Richtung, kürzer in die andere.

## step:add-driver

Füge einen **PCA9685-Treiber** hinzu. Seine Pins SDA und SCL gehen an die Pins A4 und A5 des Boards. Sein VCC geht an 5V des Boards und sein GND an den schwarzen Draht. Sein Pin V+ geht an den roten Draht: Die Servos beziehen ihren Strom von V+. Sein Pin PWM0 geht an das Signalbeinchen des Servos.

## step:add-wheel

Füge einen **Endlos drehenden Servo** hinzu. Sein Signalbeinchen geht an den Pin **PWM1** des Treibers. Sein rotes Beinchen geht an den roten Draht und sein dunkles Beinchen an den schwarzen Draht. Drücke **Start**: Der Servo schwingt, und das Rad dreht sich, dann hält es an.

## hint:needs-driver

Ziehe einen **PCA9685-Treiber** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:sda-not-on-pin

SDA des Treibers muss mit Pin A4 des Boards in einer Spalte liegen.

## hint:scl-not-on-pin

SCL des Treibers muss mit Pin A5 des Boards in einer Spalte liegen.

## hint:vplus-not-to-plus

V+ des Treibers muss mit dem roten Draht in einer Spalte liegen.

## hint:pwm0-not-on-servo

PWM0 des Treibers muss mit dem Signalbeinchen des Servos in einer Spalte liegen.

## hint:needs-wheel

Ziehe einen **Endlos drehenden Servo** aus der Schublade **Bauteile**.

## hint:signal-not-on-pwm1

Das Signalbeinchen des Rads muss mit PWM1 des Treibers in einer Spalte liegen.

## hint:wheel-not-to-plus

Das Strombeinchen des Rads muss mit dem roten Draht in einer Spalte liegen.

## hint:wheel-current

Der Endlos-Servo zieht noch nicht den richtigen Strom.

## hint:wheel-still

Das Rad dreht sich nicht. Prüfe seine drei Beinchen: Signal an PWM1, Strom an Rot, Masse an Schwarz.

## deeper:two-wires

I2C ist eine Art, wie Chips über zwei Drähte miteinander sprechen, SDA für Daten und SCL für den Takt. Der PCA9685 hört auf eine Adresse, hier 0x40. Das Board sagt ihm, welche Impulsbreite er auf jedem seiner 16 Kanäle erzeugen soll. Dadurch bleiben die eigenen Pins des Boards frei.

## deeper:continuous-servo

Im Inneren eines Endlos-Servos ist die Rückmeldung zu seiner Position gekappt. Er kann keinen Winkel finden. Also legt der Impuls die Geschwindigkeit fest: 1,5 ms heißt Stopp, 2 ms volle Fahrt in die eine Richtung und 1 ms volle Fahrt in die andere.
