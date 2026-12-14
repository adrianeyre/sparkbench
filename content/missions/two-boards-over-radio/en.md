<!-- Mission 150. Words only: the circuit and checks are in two-boards-over-radio.json. -->

## title

Two boards over radio

## summary

The shed light should come on when you press a button in the house. There is no wire between them, so give the shed’s board a radio.

## complete

The shed light follows the button. Each press goes out as a tiny radio message on channel 76 to the address NODE1. The shed’s radio listens on the same channel and address, and its board lights the LED.

## step:add-light

Both boards have their radios and Programs already. Select each board to read its Program: the house sends the button, the shed listens on the same channel and address.

Add the shed light: a **220 Ω resistor** from the shed board’s **D4** to a **red LED**, with the LED’s short leg on −. Press **Run** and hold the button: the light comes on.

## step:add-capacitor

The radio draws short bursts of current when it sends and receives. A real one can reset when its supply dips. Add a **10 µF capacitor** across the shed radio’s supply: **+** to the shed board’s **3V3** and **−** to −.

## step:let-go

Let go of the button. The house sends 0 now, and the shed light goes out. Open the **Network monitor** to see each message and where it went.

## tip:let-go

Select the **button** and release it while the Circuit runs. The **Network monitor** lists every radio message with its time.

## hint:needs-led

Drag a **red LED** and a **220 Ω resistor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:light-off

The shed light didn’t come on. Press **Run** and hold the button. Open the **Network monitor**: a lost message says why.

## hint:needs-capacitor

Drag a **capacitor** from the **Parts** drawer and set it to 10 µF.

## hint:capacitor-not-across

Put the capacitor’s **+** leg on the shed board’s **3V3** and its **−** leg on −.

## hint:light-still-on

Let go of the button while it runs. The light goes out on the next message.

## deeper:channels-and-addresses

The radio has 126 channels, each 1 MHz apart, from 2400 to 2525 MHz. Two radios hear each other only on the same channel, at the same data rate, and only when the receiver has a pipe open on the five-byte address.

## deeper:acknowledgements

When a message gets through, the receiver sends a short reply. That is how `radio.write()` knows to return true. With no reply it tries again, up to 15 times, then gives up.
