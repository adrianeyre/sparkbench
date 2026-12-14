<!-- Mission 333. Words only: the circuit and checks are in a-memory-that-keeps-its-words.json. -->

## title

A memory that keeps its words

## summary

A game should remember the high score, even with the power off. A 24LC256 EEPROM chip keeps bytes with no power at all.

## complete

The board wrote “Hello” into the chip and read it back, and the count goes up. Each byte in the chip has a two-byte address, so 32768 of them fit. They stay put when the power goes off.

## step:add-memory

The pull-up resistors and the board’s **C** Program are ready. Select the board to read it.

Add the **24LC256 EEPROM** across the middle of the breadboard. Wire **VCC** to **5V** and **GND** to **GND**. **SDA** goes to **A4** and **SCL** to **A5**. **A0**, **A1** and **A2** go to **GND**, for address 0x50. **WP** goes to **GND** too, so the chip can be written.

## step:read-it-back

Press **Run** and open the **Serial monitor**. The board reads back **Hello**. Then the stored count goes up once a second: wait for **Stored: 1**.

## tip:read-it-back

Press **Run** and wait two seconds.

## hint:needs-memory

Drag a **24LC256 EEPROM** from the **Parts** drawer and push it across the middle gap.

## hint:memory-not-powered

Wire the chip’s **VCC** to **5V** and its **GND** to **GND**.

## hint:bus-not-wired

Wire **SDA** to **A4** and **SCL** to **A5**.

## hint:address-not-set

Wire **A0**, **A1** and **A2** to **GND**. The Program looks for the chip at 0x50.

## hint:write-protected

Wire **WP** to **GND**. While it is HIGH, the chip ignores every write.

## hint:nothing-read-back

The board didn’t read back **Hello**. Check SDA and SCL, then press **Run** again.

## hint:not-counting

Keep it running for two seconds, until it says **Stored: 1**.

## deeper:busy-after-writing

Writing a byte takes the chip up to 5 ms. While it is busy it doesn’t answer, so the Program waits 5 ms after each write.

## deeper:wears-out

Each byte can be written about a million times before it wears out. Reading never wears it out. Save a high score when it changes, not on every loop.
