<!-- Template. Words only: the Circuit is in max31865-pt100.json. -->

## title

MAX31865 PT100 thermometer

## summary

A board reads a PT100 probe through a MAX31865 with the Adafruit_MAX31865 library, to a fraction of a degree, and checks for faults. Above 100 °C it lights an LED.

## run

Press **Run** and open the **Serial monitor**. Select the amplifier and raise its **Temperature** above 100 °C: the LED comes on. Tick **Probe unplugged** to see the fault.
