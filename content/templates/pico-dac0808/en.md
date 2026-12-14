<!-- Template. Words only: the Circuit is in pico-dac0808.json. -->

## title

Python: a DAC0808 and an op-amp

## summary

MicroPython sets eight Pins to a number; the DAC0808 and an op-amp turn it into 0 to 2.5 V, read back on GP26.

## run

Press **Run** and open the **Serial monitor**: the number climbs in steps of 51 and the voltage climbs with it. The battery’s + rail is 0 V here, so its − rail gives the −9 V the DAC and op-amp need.
