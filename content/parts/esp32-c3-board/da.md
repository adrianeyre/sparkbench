<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i ESP32-C3-stil** er et lillebitte 3,3 V-board bygget omkring ESP32-C3-chippen. I modsætning til den større ESP32 har det én RISC-V-processorkerne, Wi-Fi og Bluetooth LE og sin egen USB, med en lille keramisk antenne i den ene ende.

Det har 13 GPIO-ben, og GPIO 0 til 4 kan læse analoge spændinger. BOOT-knappen er forbundet til GPIO 9, så dit program kan læse den som en knap (trykket er LOW). Dets blå LED sidder på GPIO 8 og lyser, når det ben er LOW. Hold 5 V-signaler væk fra dets ben.

Brug det, i C eller MicroPython, til små Wi-Fi-dimser som en dørklokkeknap, der sender en besked til netværket. I Sparkbench er netværket et foregivet netværk inde i din browser.
