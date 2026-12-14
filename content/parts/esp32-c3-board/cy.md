<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bwrdd 3.3 V bach iawn wedi'i adeiladu o amgylch y sglodyn ESP32-C3 yw **bwrdd arddull ESP32-C3**. Yn wahanol i'r ESP32 mwy, mae ganddo un craidd prosesydd RISC-V, Wi-Fi a Bluetooth LE, a'i USB ei hun, ag antena ceramig bach ar un pen.

Mae ganddo 13 pin GPIO, a gall GPIO 0 i 4 ddarllen folteddau analog. Mae'r botwm BOOT wedi'i wifro i GPIO 9, felly gall eich Rhaglen ei ddarllen fel botwm (wedi'i wasgu yw LOW). Mae ei LED glas ar GPIO 8 ac mae'n goleuo pan fydd y pin hwnnw'n LOW. Cadwch signalau 5 V draw oddi wrth ei binnau.

Defnyddiwch ef, mewn C neu MicroPython, ar gyfer teclynnau Wi-Fi bach fel botwm cloch drws sy'n anfon neges i'r rhwydwaith. Yn Sparkbench mae'r rhwydwaith yn un esgus y tu mewn i'ch porwr.
