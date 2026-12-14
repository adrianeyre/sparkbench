<!-- Template. Words only: the Circuit is in pi-ds18b20-w1thermsensor.json. -->

## title

DS18B20 probe on the Pi

## summary

A DS18B20 probe on a Pi-style board’s GPIO 4, the Pin the kernel’s 1-Wire driver reads, with a 4.7 kΩ pull-up. The w1thermsensor library finds the probe and reads it in °C and °F.

## run

Press **Run** and open the **Serial monitor**: after the board starts up it prints the probe’s id, then a reading every second or so. Select the probe and change its **Temperature**: above 26 °C the LED lights. Take out the pull-up and the Program finds no probe.
