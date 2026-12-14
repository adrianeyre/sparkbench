<!-- Mission 172. Words only: the circuit and checks are in esp32-cam-night-watch.json. -->

## title

ESP32-CAM night watch

## summary

The ESP32-CAM has a camera. Use how bright its picture is to switch on the flash and an alarm LED in the dark, and report to the server.

## complete

The camera keeps watch. Each frame is a grid of numbers, one per pixel, so the average tells the Program how bright the scene is.

## step:add-led

The **ESP32-CAM-style board** has a **Python** Program. Select it to read it.

Add an **LED** and a **100 Ω resistor** on **IO13**, the LED’s short leg to **GND**.

## step:make-it-dark

Press **Run**. Select the board and set its **Picture in front of the camera** to **Dark night**: the flash and the LED switch on, and the **Network monitor** shows each post.

## tip:make-it-dark

Set the board’s **Picture in front of the camera** to **Dark night** during the Run.

## hint:needs-led

Drag an **LED** from the **Parts** drawer.

## hint:led-not-grounded

The LED’s short leg (the cathode) goes to **GND**.

## hint:still-light

The camera still sees light. Set the board’s **Picture in front of the camera** to **Dark night**.

## hint:no-post

Nothing reached the server yet. Joining Wi-Fi takes 2 s: let the Run go on.

## deeper:pixels

At 96 × 96 the frame has 9216 pixels, each 0 (black) to 255 (white). A bigger frame has more detail and takes longer to send.

## deeper:shared-pins

The microSD slot uses GPIO 2, 4 and 12–15 too, so a Program using the card has few Pins left.
