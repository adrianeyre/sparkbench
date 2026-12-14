<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Step sequencer** memainkan pola delapan nada, satu per satu. Setiap kali pin CLK (clock)-nya menjadi tinggi, ia pindah ke nada berikutnya. Setelah nada kedelapan, ia mulai lagi.

Ia punya tiga pin: VCC dan GND untuk daya, dan CLK. Kecepatan pola bergantung pada seberapa cepat kamu memberi pulsa pada CLK. Timer 555 yang bekerja sebagai pembuat pulsa adalah cara yang bagus untuk men-clock-nya dan memainkan putaran yang stabil.

Step sequencer dipakai dalam musik elektronik untuk memainkan putaran berulang, baseline, dan arpeggio, yaitu nada-nada sebuah akor yang dimainkan satu per satu.
