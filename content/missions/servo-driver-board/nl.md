## title

Servo’s op een driverbordje

## summary

Een PCA9685 maakt de pulsen voor maximaal 16 servo’s met slechts twee I2C-draden. Voeg er een toe, en dan een continu draaiende servo.

## complete

Het bordje praat alleen met de PCA9685 over twee draden. De PCA9685 maakt dan zelf de servopulsen. Een gewone servo gaat naar de hoek die zijn puls aangeeft. Een continu draaiende servo gebruikt dezelfde puls als snelheid: 1,5 ms zet hem stil, langer draait de ene kant op, korter de andere kant.

## step:add-driver

Voeg een **PCA9685-driver** toe. Zijn SDA- en SCL-pins gaan naar pin A4 en A5 van het bordje. Zijn VCC gaat naar 5V van het bordje en zijn GND naast de zwarte draad. Zijn V+-pin gaat naast de rode draad: de servo’s halen hun stroom uit V+. Zijn PWM0-pin gaat naar het signaalpootje van de servo.

## step:add-wheel

Voeg een **continu draaiende servo** toe. Zijn signaalpootje gaat naar de **PWM1**-pin van de driver. Zijn rode pootje gaat naast de rode draad en zijn donkere pootje naast de zwarte draad. Druk op **Start**: de servo zwaait, en het wiel draait, en stopt dan.

## hint:needs-driver

Sleep een **PCA9685-driver** uit de lade **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:sda-not-on-pin

SDA van de driver moet in dezelfde kolom zitten als pin A4 van het bordje.

## hint:scl-not-on-pin

SCL van de driver moet in dezelfde kolom zitten als pin A5 van het bordje.

## hint:vplus-not-to-plus

V+ van de driver moet in dezelfde kolom zitten als de rode draad.

## hint:pwm0-not-on-servo

PWM0 van de driver moet in dezelfde kolom zitten als het signaalpootje van de servo.

## hint:needs-wheel

Sleep een **continu draaiende servo** uit de lade **Onderdelen**.

## hint:signal-not-on-pwm1

Het signaalpootje van het wiel moet in dezelfde kolom zitten als PWM1 van de driver.

## hint:wheel-not-to-plus

Het voedingspootje van het wiel moet in dezelfde kolom zitten als de rode draad.

## hint:wheel-current

De continu draaiende servo trekt nog niet de juiste stroom.

## hint:wheel-still

Het wiel draait niet. Controleer de drie pootjes: signaal naar PWM1, voeding naar rood, massa naar zwart.

## deeper:two-wires

I2C is een manier waarop chips met elkaar praten over twee draden, SDA voor data en SCL voor de klok. De PCA9685 luistert op een adres, hier 0x40. Het bordje vertelt hem welke pulsbreedte hij op elk van zijn 16 kanalen moet maken. Zo blijven de eigen pins van het bordje vrij.

## deeper:continuous-servo

In een continu draaiende servo is de terugkoppeling naar zijn positie doorgeknipt. Hij kan geen hoek vinden. Dus de puls bepaalt de snelheid: 1,5 ms is stop, 2 ms is volle snelheid de ene kant op en 1 ms is volle snelheid de andere kant op.
