## title

Ein Handy-Display aus den Neunzigern

## summary

Das Nokia-5110-Display ist winzig, grau und sehr billig. Es läuft mit 3,3 V, also versorge es vom 3,3-V-Pin des Boards und zeige einen Titel an.

## complete

Das alte Handy-Display funktioniert. Es hat 84 Punkte in der Breite und 48 in der Höhe und läuft nur mit 3,3 V. Sein Pin für die Hintergrundbeleuchtung ist eine LED, also teilt er sich dieselben 3,3 V.

## step:add-power

Das Board hat ein **C**-Programm, das einen Titel schreibt. Wähle das Board aus, um es zu lesen.

Füge das **Nokia-5110**-Display hinzu. Verbinde **GND** mit **GND**. Verbinde **VCC** und **LIGHT** mit dem **3V3**-Pin des Boards, nicht mit **5V**. Dann die fünf Signaldrähte. **SCK** geht an **D13** und **MOSI** an **D11**. **CS** geht an **D4**, **DC** an **D5** und **RES** an **D3**.

## step:run-it

Drücke **Start**. Der Titel erscheint, mit einer Linie darunter.

## tip:run-it

Drücke **Start** und schau auf das Display.

## hint:needs-screen

Ziehe ein **Nokia-5110**-Display aus der Schublade **Bauteile**.

## hint:screen-not-powered

Das Display braucht **GND** an **GND** und sowohl **VCC** als auch **LIGHT** an **3V3**.

## hint:screen-not-wired

Prüfe die fünf Signaldrähte: **SCK** an **D13**, **MOSI** an **D11**, **CS** an **D4**, **DC** an **D5** und **RES** an **D3**.

## hint:screen-blank

Das Display zeigt noch keinen Titel. Es braucht **3V3**, nicht **5V**, also prüfe seine Stromdrähte. Drücke dann **Start**.

## deeper:voltage

Der 5110-Chip ist für 3,3 V gemacht. Bei 5 V kann er beschädigt werden. Dieses Board gibt auch an seinen Signal-Pins 5 V aus, was echte Bastler mit Widerständen lösen, die das Signal herunterteilen. Der Simulator ist netter als die Wirklichkeit.
