<!-- Mission 348. Words only: the circuit and checks are in tune-the-fm-radio.json. -->

## title

Tune the FM radio

## summary

A TEA5767 FM radio module is on the I2C lines, tuned to 88.6 MHz. Add a button that searches up the band for the next station.

## complete

The radio found the next station. The board only tells it to search; the module sweeps the band and stops where the signal is strong.

## step:add-button

The board has a **Python** Program loaded. The **TEA5767 FM radio module** runs on **3V3**, with **SDA** on **GP4** and **SCL** on **GP5**.

Add a **push button** from **GP14** to **GND**.

## step:search

Press **Run** and open the **Serial monitor**: the radio says **88.6 MHz**. Press the button: it stops on the next station, **93.2 MHz**.

## tip:search

Press **Run**, then press the button.

## hint:needs-radio

The **TEA5767 FM radio module** should be on the Bench beside the board.

## hint:radio-not-wired

On I2C, **SDA** goes to **GP4** and **SCL** to **GP5**.

## hint:needs-button

Drag a **push button** from the **Parts** drawer.

## hint:button-not-wired

Wire the button from **GP14** to **GND**.

## hint:no-station

Press **Run**, then press the button and watch the **Serial monitor**.

## deeper:fm

FM stations sit between 87.5 and 108 MHz. The radio counts in steps from a crystal, so the board tells it which step to go to.

## deeper:search

A search sweeps up in small steps and stops where the signal is stronger than the stop level. Set the level higher and it skips the weaker stations.
