<!-- Template. Words only: the Circuit is in touch-keypad-serial.json. -->

## title

Touch keypad

## summary

Twelve touch pads with no moving parts. An MPR121-style chip senses a finger near a pad and tells the board over I2C.

## run

Press **Run** and open the **Serial monitor**. Touch a pad: its number is printed and the LED lights. Change the keypad's **I2C address** to 0x5B and run it again: "No touch keypad found".
