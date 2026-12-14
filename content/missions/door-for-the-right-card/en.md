<!-- Mission 149. Words only: the circuit and checks are in door-for-the-right-card.json. -->

## title

Door that opens for the right card

## summary

A club wants a lock on its door that opens with a card, not a key. Add an RFID reader to the board. Only the right card turns the light green.

## complete

The club door knows its card. The reader sends out radio waves, and the card answers with its own number, its UID. The Program checks that number against the one it knows.

## step:add-reader

The board has a Program that uses the **MFRC522** library, and two lights: green for open, red for no.

Add the **RC522 RFID reader**. Wire **3.3V** to the board’s **3V3** pin and **GND** to −. Then the SPI wires: **SDA** to **D5**, **SCK** to **D18**, **MOSI** to **D23**, **MISO** to **D19**, and **RST** to **D22**. Press **Run**, select the reader and hold up the **Card**.

## step:wrong-tag

Now someone tries the wrong tag. Set the reader to **None**, wait for the green light to go out, then hold up the **Key fob**. Its UID is not the card’s: the red light comes on.

## tip:wrong-tag

Select the reader, choose **None**, then **Key fob**.

## hint:needs-reader

Drag an **RC522 RFID reader** from the **Parts** drawer.

## hint:short-circuit

Something joins + straight to −. Check each wire on the rails.

## hint:reader-not-powered

The reader needs **3.3V** on the board’s **3V3** pin and **GND** on −. It is a 3.3 V part: don’t use 5 V.

## hint:reader-not-on-spi

The SPI wires: **SDA** to **D5**, **SCK** to **D18**, **MOSI** to **D23** and **MISO** to **D19**.

## hint:reader-no-reset

Wire the reader’s **RST** to **D22**.

## hint:reader-silent

The reader has not read the card yet. Press **Run**, select the reader and choose **Card**. If there is still nothing, check the SPI wires.

## hint:door-shut

The green light is off. Hold up the **Card**, and check the green light’s wires.

## hint:fob-not-denied

The red light is off. Choose **None** first, then **Key fob**: the reader only sees a tag that is new to it.

## hint:fob-opened

The green light is still on. Wait a second after **None**, then try the **Key fob**.

## deeper:no-battery

The card has no battery. The reader’s coil makes a radio field at 13.56 MHz, and the card’s coil takes its power from it. That is why a card only works up close.

## deeper:memory

The card also holds 1 KB of memory in 64 blocks. A Program can read and write it with a key. Try the **RFID card memory** Template, which keeps a count of visits on the card.
