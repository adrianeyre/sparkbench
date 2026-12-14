<!-- Mission 339. Words only: the circuit and checks are in wake-up-alarm.json. -->

## title

Wake-up alarm

## summary

A bedside clock needs an alarm. Add a DS3231 clock chip, set its alarm, and read the thermometer built into it.

## complete

Your alarm clock rang. The DS3231 keeps time by itself and has two alarms of its own, so the board only asks whether one has gone off. It even knows the temperature, which it uses to keep its crystal accurate.

## step:add-rtc

The board has a Program that uses **RTClib**. Select the board to read it.

Add the **DS3231 precision real-time clock**. Wire **VCC** to the board’s **5V** pin, **GND** to −, **SDA** to **A4** and **SCL** to **A5**. Press **Run** and open the **Serial monitor**: each second it prints the time and **21.00 C**.

## step:alarm

The Program set the alarm for 5 seconds after the start. Keep it running: “Wake up!” appears and the LED lights.

## step:warm-room

The sun shines on the clock. Select it and set its **Temperature** to **30 °C**. The Serial monitor shows **30.00 C**.

## tip:alarm

Press **Run** and wait 5 seconds.

## tip:warm-room

Select the clock and set **Temperature** to 30.

## hint:needs-rtc

Drag a **DS3231 precision real-time clock** from the **Parts** drawer.

## hint:short-circuit

Something joins + straight to −. Check each wire on the rails.

## hint:rtc-not-wired

The clock needs four wires: **VCC** to **5V**, **GND** to −, **SDA** to **A4** and **SCL** to **A5**.

## hint:rtc-silent

The board can’t read the clock yet. Check its four wires, press **Run** and open the **Serial monitor**.

## hint:no-alarm

The alarm hasn’t gone off yet. Keep it running for more than 5 seconds.

## hint:alarm-led-dark

The LED is off. Check the LED and its resistor go from **D13** to −.

## hint:not-warm

The Serial monitor doesn’t show 30.00 C yet. Select the clock and set **Temperature** to 30 while it runs.

## deeper:ds1307-or-ds3231

The DS1307 uses a separate crystal, which runs a little fast or slow as the room warms and cools: a few seconds a day. The DS3231 has its crystal inside, measures the temperature and corrects for it, so it drifts only about a minute a year. It also works on 3.3 V, which the DS1307 can’t.

## deeper:quarter-degrees

The DS3231 measures temperature in steps of a quarter of a degree. Set it to 30.1 °C and it still says 30.00 C.
