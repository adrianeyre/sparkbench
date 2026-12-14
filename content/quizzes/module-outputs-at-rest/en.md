## title

Module outputs at rest

## summary

Each module senses nothing unusual. Predict the voltage on its OUT pin, or the current it lets an LED carry.

## question:flame-at-rest

A flame sensor module has a 5 V supply and sees no flame. What is the voltage on its OUT pin?

## explain:flame-at-rest

A flame sensor pulls OUT low only when it sees a flame. At rest, a resistor inside holds OUT up at the supply: 5 V.

## question:line-sensor-over-white

A line tracking sensor has a 5 V supply and sits 10 cm above plain paper. What is the voltage on its OUT pin?

## explain:line-sensor-over-white

The sensor pulls OUT low only when it is very close to a surface. At 10 cm, a resistor inside holds OUT up at the supply: 5 V.

## question:knock-at-rest

A knock sensor module has a 5 V supply and nobody knocks. What is the voltage on its OUT pin?

## explain:knock-at-rest

A knock sensor pulls OUT low when it feels a knock. At rest a resistor holds OUT up at the supply: 5 V.

## question:reed-module-no-magnet

A reed switch module has a 3.3 V supply and no magnet is near. What is the voltage on its OUT pin?

## explain:reed-module-no-magnet

A magnet pulls OUT low by closing the reed switch. Without one, a resistor holds OUT up at the supply: 3.3 V.

## question:heat-switch-cool

A heat switch module holds OUT low in a cool room. A 330 Ω resistor and a red LED run from the 5 V supply to OUT. The LED drops about 1.8 V. What current flows?

## explain:heat-switch-cool

In a cool room the module’s switch joins OUT to ground, so the current has a way home. The resistor has 5 − 1.8 = 3.2 V across it. 3.2 V ÷ 330 Ω is about 9.7 mA.

## question:gas-in-clean-air

A gas sensor module holds OUT low in clean air. A 470 Ω resistor and a red LED run from the 9 V supply to OUT. The LED drops about 1.8 V. What current flows?

## explain:gas-in-clean-air

In clean air the module’s switch joins OUT to ground. The resistor has 9 − 1.8 = 7.2 V across it. 7.2 V ÷ 470 Ω is about 15 mA.

## question:water-module-dry

A water sensor module holds OUT low while its pads are dry. A 1 kΩ resistor and a red LED run from the 5 V supply to OUT. The LED drops about 1.8 V. What current flows?

## explain:water-module-dry

While the pads are dry the module’s switch joins OUT to ground. The resistor has 5 − 1.8 = 3.2 V across it. 3.2 V ÷ 1000 Ω is 3.2 mA.

## question:voltage-module-on-nine

A voltage sensor module measures a 9 V battery. It divides the voltage by 5. What is the voltage on its S pin?

## explain:voltage-module-on-nine

The module’s two resistors share the battery’s voltage in a ratio of 4 to 1. The S pin gets one fifth of 9 V: 1.8 V.
