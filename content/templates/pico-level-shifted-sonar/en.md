<!-- Template. Words only: the Circuit is in pico-level-shifted-sonar.json. -->

## title

A 5 V sensor on a 3.3 V board

## summary

A TXS0108 level shifter sits between a 3.3 V Pico-style board and a 5 V ultrasonic sensor, so the 5 V echo never reaches a 3.3 V Pin.

## run

Press **Run** and open the **Serial monitor**: the distance is printed. Change the sensor's **Distance** to under 20 cm and the LED lights. Change the Program so it sets OE (GP17) low and the board hears "No echo".
