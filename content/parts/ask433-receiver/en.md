<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **433 MHz receiver** is the listening half of the 433 MHz radio link. When a 433 MHz transmitter on the same frequency sends, the receiver copies its pulses to its DATA Pin, so the receiving board sees the same HIGHs and LOWs the sending board made.

It is a long green board with four Pins: VCC, DATA, DATA and GND (the two DATA Pins are joined). It needs 5 V: below about 4.5 V it hears nothing. Its green coil with the brass slug tunes it, and its LM358 chip turns the weak radio signal into clean logic levels. A 17 cm wire on the ANT hole helps.

When nothing is sending, the receiver turns its gain right up and DATA chatters with random noise. That is why a Program uses the RadioHead library (`RH_ASK`): it waits for a start pattern, decodes the message and checks its sum, so the noise is ignored. The sender and receiver must use the same speed, such as 2000 bits a second. It suits doorbells, remote controls and sensor beacons.
