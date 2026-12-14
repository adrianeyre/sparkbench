## title

Thermometer and gas sensor numbers

## summary

An LM35 puts out a voltage you can work out in your head. Each MQ gas sensor has a heater that takes a steady current. Predict each one.

## question:lm35-at-room-temperature

An LM35 on a 5 V supply puts out 10 mV for each degree Celsius. The room is 25 °C. What is the voltage on its VOUT pin?

## explain:lm35-at-room-temperature

Each degree adds 10 mV. 25 × 10 mV is 250 mV, which is 0.25 V. It doesn’t matter whether the supply is 5 V or 12 V.

## question:mq7-heater-current

An MQ-7 carbon monoxide sensor has a 33 Ω heater across its 5 V supply. What current does the heater take?

## explain:mq7-heater-current

5 V ÷ 33 Ω is about 0.15 A, or 150 mA. That is far more than the sensor chips on I2C, so an MQ-7 needs a good 5 V supply, not a coin cell.

## question:mq135-heater-current

An MQ-135 smells the air in a stuffy room. Its heater is 33 Ω, like the MQ-7’s, across 5 V. What current does the heater take?

## explain:mq135-heater-current

5 V ÷ 33 Ω is about 150 mA, the same as the MQ-7. What makes the MQ-135 different is the bead inside: it reacts to the gases that build up as people breathe, not to carbon monoxide.

## question:mq3-heater-current

An MQ-3 alcohol sensor has a slightly smaller heater, 31 Ω, across 5 V. What current does the heater take?

## explain:mq3-heater-current

5 V ÷ 31 Ω is about 0.16 A, or 160 mA, a little more than the MQ-7. The MQ-3 is different in another way too: its bead has a very high resistance, so its module uses a 200 kΩ load resistor instead of 10 kΩ.
