<!-- Mission 193. Words only: the circuit and checks are in wireless-doorbell.json. -->

## title

Wireless doorbell

## summary

The bell is indoors and the button is at the gate. Join them with a cheap 433 MHz transmitter and receiver, and no wire at all.

## complete

Ding dong, with no wire! The transmitter only switches a 433 MHz carrier on and off. RadioHead’s RH_ASK turns “Ding” into a burst of pulses with a start pattern and a check sum, so the bell’s board can pick the real message out of the receiver’s noise.

## step:add-transmitter

Place the **433 MHz transmitter** by the sending board. Wire its **DATA** to pin **D12** (RH_ASK sends on D12), **VCC** to the board’s **5V** and **GND** to −. Press **Run** and press the button: the Serial monitor says “Sent Ding”.

## step:add-receiver

Now the bell. Place the **433 MHz receiver** by the other board. Wire one **DATA** pin to pin **D11**, **VCC** to that board’s **5V** (it needs 5 V) and **GND** to −. Press **Run** and press the button: the LED flashes and the Serial monitor says “Ding dong!”.

## hint:needs-transmitter

Drag a **433 MHz transmitter** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:data-not-on-d12

The transmitter’s **DATA** must reach pin **D12**: RH_ASK sends on D12 unless the Program says otherwise.

## hint:tx-gnd-not-on-minus

The transmitter’s **GND** must reach the blue − rail.

## hint:not-sent

Press **Run**, then press the button: the Program prints “Sent Ding”.

## hint:needs-receiver

Drag a **433 MHz receiver** from the **Parts** drawer onto the breadboard.

## hint:data-not-on-d11

One of the receiver’s **DATA** pins must reach pin **D11**: RH_ASK listens on D11.

## hint:rx-gnd-not-on-minus

The receiver’s **GND** must reach the blue − rail.

## hint:no-ring

The bell hasn’t rung. Check the receiver’s **VCC** is on **5V**, not 3V3: below 4.5 V it hears nothing.

## hint:led-not-lit

The LED hasn’t flashed. Check it is wired from pin **D4**.

## deeper:on-off-keying

The transmitter sends a carrier while DATA is HIGH and nothing while it is LOW. That is amplitude-shift keying (ASK), the simplest radio there is, and the way most wireless doorbells and car key fobs work.

## deeper:why-a-library

With nothing to hear, the receiver turns its gain right up, so DATA chatters with noise. RH_ASK sends a long run of pulses first, then a start pattern, then each byte as a 6-bit code with as many 1s as 0s, then a check sum. The receiver keeps only a packet whose sum adds up.

## deeper:antenna

A 17 cm wire on each module’s ANT pad is a quarter of the wavelength at 433 MHz. It can take the range from a few metres to tens of metres.
