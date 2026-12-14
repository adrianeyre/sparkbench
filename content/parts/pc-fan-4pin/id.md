<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Kipas PC 4 pin** adalah kipas komputer 12 V yang bisa kamu kendalikan.

Kabel biru adalah PWM. Kirim sinyal PWM ke situ untuk mengatur kecepatannya. Tanpa sinyal, ia berputar sekencang-kencangnya.

Kabel hijau adalah tach. Ia berdenyut dua kali setiap putaran. Ia open drain, jadi beri resistor pull-up. Hitung denyutnya untuk mengetahui kecepatannya.

Sambungkan GND kipas ke GND papan.
