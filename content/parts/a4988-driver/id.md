<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Driver stepper A4988** adalah papan kecil yang menggerakkan motor stepper bipolar seperti NEMA 17. Setiap denyut pada STEP menggerakkan motor satu langkah, dan DIR menentukan arahnya.

MS1, MS2, dan MS3 memilih microstep: langkah penuh, setengah, seperempat, seperdelapan, atau seperenam belas, supaya gerakannya lebih mulus. Sebuah pengatur kecil menentukan batas arus untuk melindungi motor. Logikanya diberi daya lewat VDD, dan motornya lewat VMOT, 8 sampai 35 V. Menyalakan catu daya motor tanpa catu daya logika adalah sebuah kesalahan.

Ini driver yang dipakai di banyak printer 3D dan mesin CNC.
