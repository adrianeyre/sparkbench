<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Rotary encoder** adalah knob yang berputar terus tanpa penahan ujung. Ia berklik saat diputar. Setiap klik adalah satu **detent**.

Di dalamnya ada dua kontak saklar. Saat kamu memutar satu klik, Pin CLK dan DT menjadi LOW lalu kembali HIGH, yang satu tepat sebelum yang lain. Yang berubah lebih dulu memberi tahu Program ke arah mana kamu memutar. Ini disebut sinyal **quadrature**. Papan ini punya pull-up 10 kΩ pada CLK dan DT, jadi hubungkan juga + dan GND.

Tekan knob dan Pin SW tersambung ke GND. SW tidak punya pull-up, jadi pakai INPUT_PULLUP.

Di Meja Kerja, seret knob atau gulir di atasnya saat simulasi berjalan untuk memutarnya satu klik demi satu. Pustaka Encoder menghitung empat langkah untuk setiap klik.
