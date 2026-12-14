<!-- Template. Words only: the Circuit is in lora-weather-beacon.json. -->

## title

LoRa weather beacon

## summary

A Pico-style board, programmed in C, reads an LM35 thermometer and sends the temperature every second over a LoRa radio; a second board with its own LoRa module prints each packet and how strong it was. Both use 433 MHz, spreading factor 7, 125 kHz and sync word 0x12.

## run

Press **Run**: the receiver's **Serial monitor** shows "Beacon 0: 25.0 C" and its RSSI. Change the LM35's temperature to see it travel. Give one Program `LoRa.setSpreadingFactor(9);` and nothing arrives: **Why isn't it working?** explains.
