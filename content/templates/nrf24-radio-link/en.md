<!-- Template. Words only: the Circuit is in nrf24-radio-link.json. -->

## title

Two boards over radio

## summary

Two boards, each with an nRF24L01 radio. Press the sender's button and the receiver's LED lights: the press goes over the radio on channel 76 to the address NODE1.

## run

Press **Run**, then hold the sender's button: the receiver's LED lights. Open the **Network monitor** to see each radio message. Change the receiver's channel with `radio.setChannel(90);` and the messages are lost: **Why isn't it working?** explains.
