<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **PCA9685 servodriver** maakt 16 PWM-uitgangen uit twee I2C-draden, zodat één microcontroller veel servo's kan aansturen of veel leds kan dimmen.

Je stelt zijn frequentie in, 50 Hz voor servo's, en dan wanneer elke uitgang in elke cyclus aan en uit gaat. De servo's krijgen hun stroom van de V+-aansluiting uit een eigen voeding, niet van de microcontroller.

Hij wordt gebruikt voor robotarmen, lopende robots en andere projecten met veel servo's.
