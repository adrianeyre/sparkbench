<!-- Mission 169. Words only: the circuit and checks are in esp32-c3-boot-doorbell.json. -->

## title

A doorbell on the ESP32-C3’s BOOT button

## summary

The ESP32-C3 board has a BOOT button you can read from a Program. Make it a Wi-Fi doorbell that tells the server when someone presses it.

## complete

Ding! The BOOT button is wired to GPIO 9. It picks the boot mode at power-up, then it is a free button for your Program.

## step:add-led

The **ESP32-C3-style board** has a **Python** Program. Select it to read it.

Add an **LED** and a **100 Ω resistor** on **GPIO3**, the LED’s short leg to **GND**.

## step:press-boot

Press **Run**. Wait for **Ready** in the Serial monitor, then select the board and hold its **BOOT button**.

## tip:press-boot

Hold the board’s **BOOT button** during the Run.

## hint:needs-led

Drag an **LED** from the **Parts** drawer.

## hint:led-not-grounded

The LED’s short leg (the cathode) goes to **GND**.

## hint:no-ding

No doorbell post yet. Wait for **Ready**, then hold the **BOOT button** in the board’s Stimuli.

## deeper:risc-v

The ESP32-C3 has one RISC-V core, where the ESP32 has two Xtensa cores. RISC-V is an open design anyone may build.

## deeper:strapping

Held at power-up, BOOT puts the chip in download mode. After that the Program can read it like any button.
