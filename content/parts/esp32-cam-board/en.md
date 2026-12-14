<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **ESP32-CAM-style board** is a 3.3 V ESP32 Wi-Fi board with a small camera on top. During a Run you choose the picture in front of the camera, and your MicroPython Program reads it with the `camera` module, for example to notice when something changes.

It has a very bright white flash LED on GPIO 4 and a microSD card slot. The card slot uses GPIO 2, 4 and 12 to 15, so those pins are busy when a card is in use. It has no USB socket of its own: a real one is programmed through a USB-to-serial adapter on its U0T and U0R pins.

Use it for camera projects: switching on a light when someone appears, or posting a message over Wi-Fi. In Sparkbench the network is a pretend one inside your browser.
