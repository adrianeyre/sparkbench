<!-- Mission 335. Words only: the circuit and checks are in radio-link-in-python.json. -->

## title

Radio link in Python

## summary

A gate button should light a lamp at the far end of the garden. Two Pico-style boards with nRF24L01 radios carry the press, with no wire between them.

## complete

The garden lamp follows the button. The sender’s radio sends a 4-byte message to the address NODE1. The receiver’s radio listens on that address and answers, so the sender knows it got there.

## step:add-capacitor

Both boards have their radios and **Python** Programs. Select each board to read its Program: one sends the button, the other listens.

A radio draws short bursts of current when it sends, and its supply can dip. Add a **10 µF capacitor** across the receiver radio’s supply: **+** to its **VCC** (the receiver board’s **3V3**) and **−** to −.

## step:add-lamp

Now add the garden lamp: a **220 Ω resistor** from the receiver board’s **GP14** to a **red LED**, with the LED’s short leg on −.

## step:press-the-button

Press **Run** and hold the button. The lamp comes on, and the receiver prints **Got 1**. Open the **Network monitor** to see each 4-byte message.

## tip:press-the-button

Press **Run**, then hold the button.

## hint:needs-capacitor

Drag a **capacitor** from the **Parts** drawer and set it to 10 µF.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:capacitor-not-across

Put the capacitor’s **+** leg on the receiver radio’s **VCC** and its **−** leg on −.

## hint:needs-lamp

Drag a **red LED** and a **220 Ω resistor** from the **Parts** drawer.

## hint:nothing-heard

The receiver hasn’t heard a press yet. Press **Run** and hold the button. The **Network monitor** says why a message was lost.

## hint:lamp-off

The lamp didn’t come on. Check that the resistor goes to **GP14** and the LED’s short leg is on −.

## deeper:three-volts

The nRF24L01 runs on 1.9 V to 3.6 V, so it takes power from **3V3**. On 5 V it would be damaged. Its signal Pins can take 5 V, so it can still talk to a 5 V board.

## deeper:spi-and-ce

SPI carries the settings and the message between board and radio. CSN picks the radio on the bus. CE tells it to start sending or listening.
