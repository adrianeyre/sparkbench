<!-- Template. Words only: the Circuit is in pico-tf-luna-uart.json. -->

## title

Pico lidar on a serial port in Python

## summary

A TF-Luna with CONFIG left open sends its readings as 9-byte frames on TXD. A Pico-style board reads them on UART0 with machine.UART and lights an LED closer than 30 cm.

## run

Press **Run** and open the **Serial monitor**. Select the lidar and change its **Obstacle distance**.
