<!-- Template. Words only: the Circuit is in level-shifted-sonar.json. -->

## title

A 5 V sensor on a 3.3 V board in C

## summary

The same level-shifted sonar with a C Program: the TXS0108 turns the 3.3 V trigger into 5 V and the 5 V echo into 3.3 V.

## run

Press **Run** and open the **Serial monitor**: the distance is printed. Change the sensor's **Distance** to under 20 cm and the LED lights. Change the Program so it sets OE (GP17) low and the board hears "No echo".
