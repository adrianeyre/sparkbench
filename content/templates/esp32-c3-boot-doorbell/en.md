<!-- Template. Words only: the Circuit is in esp32-c3-boot-doorbell.json. -->

## title

ESP32-C3 BOOT doorbell

## summary

An ESP32-C3-style board reads its own BOOT button on GPIO 9 with MicroPython. Each press lights the LED and posts to /doorbell on the pretend network.

## run

Press **Run** and wait for **Ready**. Select the board and hold the **BOOT button**: the **Network monitor** shows the post.
