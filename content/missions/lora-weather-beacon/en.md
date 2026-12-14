<!-- Mission 194. Words only: the circuit and checks are in lora-weather-beacon.json. -->

## title

LoRa weather beacon

## summary

A thermometer at the bottom of a field sends its reading to the house by LoRa, a slow radio that reaches kilometres.

## complete

The beacon’s reading reached the base. LoRa spreads each packet over a wide band in rising chirps, so it can be heard far below the noise. Both radios must share the frequency, spreading factor, bandwidth and sync word, or nothing arrives.

## step:add-beacon-radio

The base is listening. Give the beacon its radio: place a **LoRa module** by the beacon board and wire **NSS** to **GP17**, **MOSI** to **GP19**, **MISO** to **GP16**, **SCK** to **GP18**, **RST** to **GP20**, **DIO0** to **GP21**, **3.3V** to the board’s **3V3** and **GND** to −. Press **Run**: the base prints “Beacon 0”.

## step:warm-up

Warm the **LM35** up to **30 °C** and keep it running: the next readings at the base say about 30 C.

## tip:warm-up

Select the LM35 and drag its **Temperature** while the Circuit runs.

## hint:needs-lora

Drag a **LoRa module** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:nss-not-on-gp17

The radio’s **NSS** must reach **GP17**: `LoRa.setPins(17, 20, 21)` picks the radio with it.

## hint:vcc-not-on-3v3

The radio’s **3.3V** pin needs the board’s **3V3**. It runs on 3.3 V only: 5 V would damage it.

## hint:lora-gnd-not-on-minus

The radio’s **GND** must reach the blue − rail.

## hint:no-beacon

The base hasn’t heard a beacon. If the beacon says “Starting LoRa failed!”, check **MISO** and **MOSI** aren’t swapped.

## hint:not-warm

Set the LM35 to **30 °C** while the Circuit runs, and wait a couple of seconds for the next packet.

## deeper:spreading-factor

The spreading factor (7 to 12) is how long each chirp lasts. Each step up doubles the time a packet takes, but lets the receiver dig a weaker signal out of the noise, so it reaches further.

## deeper:sharing-the-air

LoRa is allowed on bands such as 433 MHz and 868 MHz without a licence, as long as each radio only sends for a small part of the time. A beacon that sends a few bytes once a minute fits easily.
