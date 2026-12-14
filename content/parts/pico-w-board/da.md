<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i Pico W-stil** er Pico-boardet med Wi-Fi tilføjet. Det har samme RP2040-chip, de samme 40 ben i samme rækkefølge og samme 3,3 V-logik, plus en Wi-Fi-chip under en lille metaldåse, med antennen trykt for enden af boardet.

Dets egen LED er koblet til Wi-Fi-chippen, ikke til RP2040. I MicroPython tænder du den med `Pin("LED")`; `Pin(25)` gør intet, du kan se. Hold 5 V-signaler væk fra dets ben.

Brug det til MicroPython- eller C-projekter, der taler over Wi-Fi: send sensormålinger til en server og læs dem igen på et andet board. I Sparkbench er netværket et foregivet netværk inde i din browser.
