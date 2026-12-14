<!-- Template. Words only: the Circuit is in ds18b20-two-probes.json. -->

## title

Two DS18B20 probes on one wire

## summary

Two waterproof DS18B20 probes share one data wire on D2, the 1-Wire bus, with one 4.7 kΩ pull-up. The DallasTemperature library finds each by its own address.

## run

Press **Run** and open the **Serial monitor**. Select a probe and change its **Temperature**: above 26 °C, the LED lights.
