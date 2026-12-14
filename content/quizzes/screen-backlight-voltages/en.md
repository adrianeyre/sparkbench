## title

Backlights and their resistors

## summary

A screen’s backlight Pin is a load with its own resistor inside. Put a resistor in front of it and work out the voltage at the Pin.

## question:nokia-backlight-pin

A Nokia 5110 runs from 3.3 V. A 100 Ω resistor goes from 3.3 V to its backlight Pin. The backlight has 330 Ω inside. What is the voltage at the backlight Pin?

## explain:nokia-backlight-pin

The two resistors make a divider: 100 Ω above 330 Ω. The Pin gets 330 ÷ 430 of 3.3 V, which is about 2.5 V.

## question:st7735-backlight-pin

A 1.8" TFT is on 5 V. A 300 Ω resistor goes from 5 V to its LED Pin. The backlight draws like 150 Ω. What is the voltage at the LED Pin?

## explain:st7735-backlight-pin

It is a divider: 300 Ω above 150 Ω. The Pin gets 150 ÷ 450 of 5 V, which is about 1.7 V. The backlight would be dim.

## question:ili9341-backlight-pin

A 2.4" TFT is on 5 V. A 100 Ω resistor goes from 5 V to its LED Pin. The big backlight draws like 68 Ω. What is the voltage at the LED Pin?

## explain:ili9341-backlight-pin

It is a divider: 100 Ω above 68 Ω. The Pin gets 68 ÷ 168 of 5 V, which is about 2.0 V. The big screen takes more current than the small one, so the same resistor drops more.

## question:lcd1602-backlight-current

The backlight of a 16×2 LCD has a 100 Ω resistor inside, then a white LED that drops about 3 V. A 220 Ω resistor goes from 5 V to its A Pin, and K goes to 0 V. About what current flows?

## explain:lcd1602-backlight-current

The resistors add to 320 Ω. The LED takes about 3 V, so 2 V is left across them. 2 ÷ 320 is about 6 mA. The real answer is a touch different because an LED’s drop changes with current.

## question:lcd2004-supply-current

A 20×4 LCD with a backpack draws like a 200 Ω resistor. A 100 Ω resistor goes between 5 V and its VCC. What current flows?

## explain:lcd2004-supply-current

The two resistors are in series: 300 Ω in all. 5 V ÷ 300 Ω is about 17 mA. The backlight is the biggest part of that.
