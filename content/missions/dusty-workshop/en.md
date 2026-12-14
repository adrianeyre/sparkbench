<!-- Mission 190. Words only: the circuit and checks are in dusty-workshop.json. -->

## title

Dusty workshop

## summary

Sanding wood fills a workshop with fine dust. Build a dust monitor on a Mega-style board: a cheap GP2Y1010 first, then a PMS5003 particle counter on its second serial port.

## complete

The workshop knows when to put on masks. The finest dust, PM2.5, is small enough to get deep into the lungs, so it is the number air quality reports watch.

## step:add-gp2y1010

The board has a **C** Program loaded. Select the board to read it.

Add the **GP2Y1010 dust sensor**. Wire **V-LED** and **Vcc** to **5V**, **LED-GND** and **S-GND** to **GND**, **LED** to **D2** and **Vo** to **A0**. Press **Run**, select it and raise its **Dust** to **0.35 mg/m³**: the Serial monitor shows about 350 µg/m³.

## step:add-pms5003

Now add the **PMS5003 particle sensor**, which counts the specks with a laser. Wire **VCC** to **5V**, **GND** to **GND**, its **TX** to **RX1 (D19)** and its **RX** to **TX1 (D18)**: TX always goes to RX. Press **Run**: a PMS5003 line arrives every second.

## hint:needs-gp2y1010

Drag a **GP2Y1010 dust sensor** from the **Parts** drawer.

## hint:gp2y1010-not-wired

The GP2Y1010 needs **V-LED** and **Vcc** to **5V**, **LED-GND** and **S-GND** to **GND**, **LED** to **D2** and **Vo** to **A0**.

## hint:no-dust

Not 350 µg/m³ yet. Press **Run**, select the dust sensor and set its **Dust** to 0.35 mg/m³.

## hint:needs-pms5003

Drag a **PMS5003 particle sensor** from the **Parts** drawer.

## hint:pms5003-not-wired

Wire the PMS5003’s **TX** to **D19 (RX1)**, its **RX** to **D18 (TX1)**, **VCC** to **5V** and **GND** to **GND**.

## hint:no-pms

No PMS5003 lines yet. Check its **TX** goes to **RX1** (not TX1), then press **Run** and wait a second.

## deeper:two-sensors

The GP2Y1010 lights the dust with an infrared LED and measures how much light bounces off it: cheap, but it can’t tell big specks from small. The PMS5003 counts each speck as it crosses a laser and sorts them by size.

## deeper:second-port

The Mega-style board has four serial ports. Serial goes to the computer; Serial1, on pins 18 and 19, is free for the sensor, so the Serial monitor still works.
