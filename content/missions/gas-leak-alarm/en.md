<!-- Mission 192. Words only: the circuit and checks are in gas-leak-alarm.json. -->

## title

Gas leak alarm

## summary

A caravan has a gas cooker. Build a leak alarm with a gas sensor module from the MQ family, chosen for the gas you want to catch.

## complete

Your alarm sniffs for gas. Each member of the MQ family has a sensing element tuned to different gases: the MQ-5 for LPG, the MQ-4 for methane, the MQ-2 for smoke, the MQ-8 for hydrogen and the MQ-9 for carbon monoxide.

## step:add-gas-sensor

The board has a **C** Program and an alarm LED on D13. Select the board to read it.

Add a gas sensor module from the **MQ** family: the **MQ-5** is made for LPG, the cooker gas in caravans. Wire **VCC** to **5V**, **GND** to **GND**, **AO** to **A0** and **DO** to **D7**. Press **Run**: the Serial monitor shows the gas level. Its heater needs about 20 seconds to warm up.

## step:leak

Test the alarm. Keep it running for **20 seconds** while the heater warms, then select the gas sensor and raise its **Gas** to **5000 ppm**: the gas level climbs, DO goes low and the alarm LED lights.

## tip:leak

Press **Run**, wait 20 seconds, then set the gas sensor’s **Gas** to 5000 ppm.

## hint:needs-mq

Drag a gas sensor module from the **Parts** drawer: the **MQ-5** is made for LPG.

## hint:mq-not-wired

Wire the gas sensor’s **AO** to **A0** and **DO** to **D7**.

## hint:no-gas-level

Press **Run** and open the **Serial monitor**.

## hint:no-alarm

The alarm LED is off. Let it run for more than 20 seconds so the heater warms up, then raise the sensor’s **Gas**.

## deeper:family

The MQ sensors share a board, pins and heater; only the sensing element differs. Each gas lowers its resistance by a different amount, so the same AO voltage means a different number of ppm on each one.

## deeper:warm-up

The element must be hot (about 300 °C) before gases change how well it conducts, so its readings mean nothing for the first 20 to 30 seconds.
