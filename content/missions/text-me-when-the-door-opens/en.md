<!-- Mission 343. Words only: the circuit and checks are in text-me-when-the-door-opens.json. -->

## title

Text me when the door opens

## summary

A SIM800L GSM modem is ready to text your phone. Add a reed switch to the door so the board knows when it opens.

## complete

The door texts you. The SIM800L joins the mobile network by itself; the board only sends it AT commands. It needs bursts of 2 A when it transmits, which is why it runs straight from the cell and not from the board.

## step:add-switch

The board has a **Python** Program loaded. The **SIM800L GSM module** runs from the cell (its **VCC** on **+**), with **RXD** on **GP0** and **TXD** on **GP1**.

Add a **reed switch** from **GP15** to **GND**. The magnet on the door closes it while the door is shut.

## step:open-the-door

Press **Run** and open the **Phone**. Wait for the network (about 5 seconds). Then select the reed switch, bring the magnet close (the door shuts), and take it away again (the door opens). The phone gets a text.

## tip:open-the-door

Press **Run**, wait, then move the reed switch’s magnet close and away.

## hint:needs-modem

The **SIM800L GSM module** should be on the Bench beside the board.

## hint:modem-not-powered

The SIM800L runs from the cell: **VCC** to **+**. The board’s 3.3 V can’t give 2 A, and 5 V would damage it.

## hint:needs-switch

Drag a **reed switch** from the **Parts** drawer.

## hint:switch-not-wired

Wire the reed switch from **GP15** to **GND**.

## hint:no-text

No text yet. Wait until the network is found, then shut and open the door. If the Serial monitor says UNDER-VOLTAGE, the modem isn’t getting enough current.

## deeper:at-commands

AT commands are plain text. `AT+CMGF=1` picks text mode, `AT+CMGS` starts a text to a number, and Ctrl+Z (byte 26) sends it.

## deeper:burst-current

A GSM modem transmits in short bursts of up to 2 A. Thin wires or a weak supply let the voltage sag, and below 3.4 V the modem resets.
