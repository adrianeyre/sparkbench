<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Stepper gauge X27** adalah motor stepper mungil dengan jarum penunjuk, dibuat untuk dial seperti spidometer. Setiap langkah menggerakkan jarum setengah derajat, pada sapuan 315°.

Kumparannya hanya butuh beberapa miliampere, jadi empat pin mikrokontroler bisa menggerakkannya langsung, tanpa papan driver. Penahan bawaan menghentikan jarum di kedua ujung, jadi program biasanya melangkahkannya kembali ke nol dulu.

Dipakai untuk alat ukur dan dial: jam, termometer, dan meter.
