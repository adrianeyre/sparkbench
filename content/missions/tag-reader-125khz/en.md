<!-- Mission 347. Words only: the circuit and checks are in tag-reader-125khz.json. -->

## title

Read a 125 kHz tag

## summary

Gym fobs and pet chips use 125 kHz tags. The RDM6300 reader sends 5 V signals, too much for the board: bring them down to 3.3 V with two resistors.

## complete

The tag’s ID came through. The RDM6300 does all the radio work and sends the ID as text. The two resistors keep its 5 V signal safe for the board.

## step:add-divider

The board has a **Python** Program loaded. The **RDM6300 125 kHz RFID reader** runs on **VBUS** (5 V), and its **TX** wire ends on the breadboard.

Make a divider: a **1 kΩ resistor** from the reader’s **TX** to **GP1**, and a **2 kΩ resistor** from **GP1** to **GND**.

## step:show-a-tag

Press **Run** and open the **Serial monitor**. Select the reader and set **Tag held to the reader** to a card: its ID prints.

## tip:show-a-tag

Press **Run**, then select the reader and pick a card for **Tag held to the reader**.

## hint:needs-reader

The **RDM6300 125 kHz RFID reader** should be on the Bench beside the board.

## hint:reader-not-powered

The reader needs 5 V: **+5V** to **VBUS**.

## hint:straight-to-pin

The reader’s TX is 5 V, too much for **GP1**. It goes through the 1 kΩ resistor.

## hint:needs-divider

Add both resistors: 1 kΩ from TX to **GP1**, 2 kΩ from **GP1** to **GND**.

## hint:no-tag

Press **Run** and select the reader and pick a card for **Tag held to the reader**.

## deeper:divider

The divider passes two thirds of the voltage on: 5 V × 2 kΩ ÷ 3 kΩ ≈ 3.3 V, just right for the board.
