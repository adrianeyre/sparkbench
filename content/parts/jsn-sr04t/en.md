<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **JSN-SR04T** is a waterproof ultrasonic distance sensor. A sealed transducer on a 2.5 m cable sends a burst of sound and listens for its echo with the same transducer; a control board times it. It uses the same pins as the HC-SR04: a 10 µs pulse on **Trig** starts a measurement, and **Echo** stays high for the sound's round trip.

The control board has four pins: 5V, Trig, Echo and GND, and runs from 3 V to 5.5 V. It measures from about **25 cm to 4.5 m**. Closer than 25 cm the transducer is still ringing from its own burst, so it can't hear the echo: this is its blind zone.

It suits water tank levels, car parking sensors and outdoor robots. On a robot in the Arena it measures the real distance ahead.
