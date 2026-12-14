<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INMP441** adalah mikrofon MEMS digital pada papan bundar kecil. Alih-alih tegangan, ia mengirim sampel suara 24 bit ke papan lewat bus I2S: papan menggerakkan SCK (clock bit) dan WS (slot mana, kiri atau kanan), dan mikrofon menjawab di SD.

Pin-pinnya adalah L/R, WS, SCK, SD, VDD, dan GND. Dengan L/R ke GND (atau dibiarkan terbuka) ia mengirim di slot kiri; dengan L/R ke VDD, di slot kanan. Ia hanya bekerja pada 1,8–3,3 V: 5 V merusaknya. Baca dengan library I2S di C atau machine.I2S di MicroPython, pada papan yang punya I2S seperti ESP32.

Atur **Tingkat suara** (dB) dan **Nada suara** saat simulasi berjalan: bacaan sampelnya menunjukkan keduanya. Simulator tidak pernah memakai mikrofon komputermu.
