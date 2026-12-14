<!-- Mission 121. Words only: the circuit and checks are in pro-mini-says-hello.json. -->

## title

The Pro Mini-style board says hello

## summary

A board with no USB needs a USB-serial adapter to talk to the Serial monitor.

## complete

The adapter carried the board's serial bytes to the computer. The Pro Mini-style board has no USB of its own, and that is what makes it so small.

## step:add-adapter

The **Pro Mini-style board** sits on the Bench. Its Program prints a line on **Serial** each second. But this board has no USB socket, so nothing can reach the computer yet.

Put a **USB-serial adapter** on the breadboard. Press **Hint** to see where.

## step:power

The adapter can power the board. Wire the adapter's **VCC** to the board's **VCC** pin, and its **GND** to the board's **GND**.

## step:cross

Now the data. Cross the wires: the adapter's **TXD** goes to the board's **RXI**, and the adapter's **RXD** goes to the board's **TXO**.

## step:run

Press **Run** and open the **Serial monitor**. The adapter passes on what the board says.

## tip:run

Press **Run** and watch the Serial monitor.

## hint:needs-adapter

Add a **USB-serial adapter** from the Parts drawer.

## hint:adapter-no-power

The adapter's **VCC** must join the board's **VCC**, and its **GND** the board's **GND**.

## hint:not-crossed

Each end sends on TX and listens on RX. So the adapter's **TXD** goes to the board's **RXI**, and its **RXD** to the board's **TXO**.

## hint:no-hello

Nothing arrived. Check the TX and RX wires cross over, and that both share **GND**.

## deeper:why-no-usb

A USB-to-serial chip costs money and takes space. On a board that goes inside a finished gadget, you only need it while you upload the Program. So the Pro Mini-style board leaves it off, and you plug an adapter in when you need one.
