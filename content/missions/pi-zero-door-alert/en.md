<!-- Mission 173. Words only: the circuit and checks are in pi-zero-door-alert.json. -->

## title

A Pi Zero door alert

## summary

The Pi Zero is a tiny computer that joins Wi-Fi as it boots. Make a door switch send an alert with just `requests`.

## complete

The door alert works. Its operating system joined the network at boot, so the Program never set up Wi-Fi itself.

## step:add-button

The **Pi Zero-style board** has a **Python** Program. Select it to read it.

Add a **push button** between **GPIO17** and **GND**.

## step:open-the-door

Press **Run** and wait for the board to boot. Then hold the button: the **Network monitor** shows a post to **/door**.

## tip:open-the-door

Hold the push button after the board has booted.

## hint:needs-button

Drag a **push button** from the **Parts** drawer.

## hint:button-not-wired

One side of the button goes to **GPIO17**, the other to **GND**.

## hint:no-alert

No alert yet. It boots for 2 s first: hold the button after that.

## deeper:single-board

A Single-board computer runs a whole operating system. It keeps Wi-Fi, files and the clock going while your Program runs.

## deeper:pull-up

`Button(17)` turns on the Pin’s pull-up, so it reads HIGH until the button joins it to GND.
