<!-- Template. Words only: the Circuit is in hc06-bluetooth-led.json. -->

## title

HC-06 Bluetooth LED

## summary

An HC-06 joins the board's serial port to a pretend phone, just like an HC-05 but with four Pins and only the slave role. Send 1 or 0 from the phone to switch the LED. A divider brings the board's 5 V TX down to 3.3 V for the module's RXD.

## run

Press **Run** and open the **Phone**. Send `1`: the LED lights and the phone shows "LED on". Send `0` to switch it off.
