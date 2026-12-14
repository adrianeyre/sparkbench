<!-- Mission 345. Words only: the circuit and checks are in post-over-ethernet.json. -->

## title

Post a reading over Ethernet

## summary

This board has no Wi-Fi, but it has a W5500 Ethernet module. Add a dial, and the board posts its reading to the pretend server.

## complete

The reading reached the server over a cable. The W5500 handles the network itself; the board just hands it the bytes over SPI.

## step:add-dial

The board has a **Python** Program loaded. The **W5500 Ethernet module** runs on **VBUS** (5 V), is on SPI (**SCS** on **GP17**) and its cable is plugged in.

Add a **potentiometer**: one end to **3V3**, the other to **GND**, and its middle (the wiper) to **GP26**.

## step:run-it

Press **Run** and open the **Network monitor**. After a second the board has an address, then its reading is posted every two seconds.

## tip:run-it

Press **Run** and open the **Network monitor**.

## hint:needs-module

The **W5500 Ethernet module** should be on the Bench beside the board.

## hint:spi-not-wired

The module’s **SCS** goes to **GP17**.

## hint:needs-dial

Drag a **potentiometer** from the **Parts** drawer.

## hint:dial-not-wired

The potentiometer’s middle Pin (the wiper) goes to **GP26**.

## hint:no-post

Nothing posted yet. Is **Ethernet cable plugged in** ticked on the module? Without a link it never gets an address.

## deeper:dhcp

DHCP is how a new device gets its address: it asks the network, and a server hands one out. Here the pretend network does that.
