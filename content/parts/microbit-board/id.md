<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala micro:bit** adalah papan 3,3 V yang dibuat untuk belajar. Di bagian depannya ada 25 LED merah dalam kisi 5 × 5 dan dua tombol, A dan B. Di dalamnya ada akselerometer, yang merasakan kemiringan dan guncangan, kompas, dan sensor suhu. Saat simulasi berjalan, kamu mengatur kemiringan, guncangan, arah kompas, dan suhu dengan Stimulus-nya.

Pin-pinnya adalah bantalan emas di sepanjang tepi bawah. Cincin besar, 0, 1, 2, 3V, dan GND, adalah yang mudah dikabeli; bantalan kecil adalah pin lainnya. Ia diletakkan di Meja Kerja di samping breadboard. Jauhkan 5 V dari pin-pinnya.

Kamu memprogramnya dengan MicroPython: mulai dengan `from microbit import *`, lalu `display.show(Image.HEART)`, `button_a.is_pressed()`, atau `accelerometer.get_x()`.
