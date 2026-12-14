<!-- Mission 146. Words only: the circuit and checks are in log-the-temperature.json. -->

## title

Log the temperature every 10 seconds

## summary

A greenhouse needs a record of how warm it gets. Write the temperature to a file on a microSD card every 10 seconds.

## complete

The greenhouse has its log. Each line is a time and a temperature, split by a comma: a CSV file that a spreadsheet can open.

## step:add-card

The board’s **Python** Program reads a **DHT22** and adds a line to **temp.csv** every 10 seconds. Select the board to read it.

Add the **microSD card module**. Wire **VCC** to **VBUS** (5 V) and **GND** to **GND**. It talks over **SPI**: **SCK** to **GP18**, **MOSI** to **GP19**, **MISO** to **GP16** and **CS** to **GP17**.

## step:add-sensor

Add the **DHT22**. Wire **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.

## step:log-it

Press **Run** and open the **SD card** panel. Every 10 seconds **temp.csv** gets a new line. Keep it running for half a minute.

## step:warm-up

The sun comes out. Select the DHT22 and set its **Temperature** to **30**. Within 10 seconds a line ending in 30.0 is added to the log.

## tip:log-it

Press **Run**, open the **SD card** panel and wait half a minute.

## tip:warm-up

Keep it running and set the DHT22’s **Temperature** to 30.

## hint:needs-card

Drag a **microSD card module** from the **Parts** drawer.

## hint:card-not-powered

The card module needs **VCC** on **VBUS** (5 V) and **GND** on **GND**. Its regulator makes the 3.3 V the card needs.

## hint:card-not-wired

Check the four SPI wires: **SCK** to **GP18**, **MOSI** to **GP19**, **MISO** to **GP16** and **CS** to **GP17**.

## hint:sensor-not-wired

The DHT22 needs three wires: **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.

## hint:log-short

temp.csv doesn’t have three readings yet. Keep it running for half a minute. If there is no file, check **MISO**: without it the board can’t hear the card. **Why isn’t it working?** can tell you more.

## hint:not-warmer

No line ends in 30.0 yet. Keep it running, set the DHT22’s **Temperature** to 30, and wait 10 seconds.

## deeper:csv

CSV means comma-separated values. Each line is one row, and the commas split it into columns. A spreadsheet opens the file as a table, ready to draw a graph.

## deeper:buffer

A card is written in blocks of 512 bytes. The driver keeps the text in memory until the block is full or the file is closed. Close the file each time, or a power cut loses the last lines.

## deeper:empty-card

The card here is pretend: its files live in the Run. Press **Reset** and the card is empty again. While it runs, the **SD card** panel can download a file.
