<!-- Template. Words only: the Circuit is in dac0808-op-amp.json. -->

## title

Numbers to voltages: the DAC0808

## summary

A DAC0808 sinks a current set by the 8-bit number on its inputs; an op-amp turns the current into 0 to 2.5 V, which lights an LED and goes back to A0.

## run

Press **Run** and open the **Serial monitor**: the number climbs in steps of 51 and the voltage climbs with it. The battery’s + rail is 0 V here, so its − rail gives the −9 V the DAC and op-amp need; the board runs on its USB.
