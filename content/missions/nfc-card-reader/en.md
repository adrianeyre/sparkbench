<!-- Mission 346. Words only: the circuit and checks are in nfc-card-reader.json. -->

## title

NFC card reader

## summary

Bank cards and phones talk NFC. A PN532 NFC reader is on the I2C lines: add an LED that lights when a card is read.

## complete

The reader found the card. It powers the card with its own radio field at 13.56 MHz and reads the card’s unique ID, the same way a door entry card works.

## step:add-led

The board has a **Python** Program loaded. The **PN532 NFC module** has its switches on I2C, with **SDA** on **GP4** and **SCL** on **GP5**.

Add an **LED** with a **470 Ω resistor** from **GP15** to **GND**.

## step:show-a-card

Press **Run** and open the **Serial monitor**. Select the reader and set **Tag held to the reader** to **Card**: its UID prints and the LED lights.

## tip:show-a-card

Press **Run**, then select the reader and pick a card for **Tag held to the reader**.

## hint:needs-reader

The **PN532 NFC module** should be on the Bench beside the board.

## hint:reader-not-wired

On I2C, **SDA** goes to **GP4** and **SCL** to **GP5**.

## hint:needs-led

Drag an **LED** and a **resistor** from the **Parts** drawer.

## hint:no-card

No card yet. Choose a **Tag** on the reader. If the Serial monitor shows an error, check the switches are on I2C.

## deeper:interfaces

The PN532 can talk I2C, SPI or UART. Two small switches on the board pick which one: the wiring and the switches must agree.
