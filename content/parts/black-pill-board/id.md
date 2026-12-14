<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala Black Pill** adalah papan 3,3 V yang cepat, dibuat di sekitar STM32F411, chip ARM Cortex-M4 yang berjalan pada 100 MHz. Bentuknya mirip papan ala Blue Pill, tetapi punya soket USB-C, memori lebih besar, dan tombol pengguna bertanda KEY.

Pin-pinnya dinamai menurut port, seperti PA0 dan PB7. Pin bertanda FT tahan 5 V; yang lain tidak. LED birunya di PC13 menyala saat pin itu LOW, dan tombol KEY-nya tersambung ke PA0.

Ia menjalankan C atau MicroPython, dengan nama pin seperti "C13" atau "A0".
