<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DAC0808** adalah pengubah digital ke analog (DAC) 8 bit. Ia membaca angka dari 0 sampai 255 di pin A1 sampai A8, dengan A1 sebagai bit paling berarti. Pin IOUT-nya lalu menyerap sebanyak itu per 256 dari arus acuan. Arus acuan adalah arus yang mengalir ke VREF(+) lewat sebuah resistor, misalnya 10 kΩ dari 5 V untuk 0,5 mA.

Ini chip 16 pin. VCC menerima +5 V, dan **VEE** butuh catu negatif, misalnya −9 V. Itu membuat IOUT bisa bekerja di 0 V. IOUT memberi arus, bukan tegangan, jadi biasanya ia masuk ke masukan − sebuah op-amp. Resistor dari keluaran op-amp kembali ke masukan itu mengubah arus menjadi tegangan: 0,5 mA lewat 5 kΩ adalah 2,5 V.

Papan bisa menulis angka ke delapan pinnya dan mendapat tegangan yang stabil. Ubah angkanya dengan cepat dan ia membuat gelombang landai, segitiga, dan sinus.
