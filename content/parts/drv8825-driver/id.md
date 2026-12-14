<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Driver stepper DRV8825** bekerja seperti A4988: pulsa pada STEP menggerakkan motor stepper bipolar, dan DIR menentukan arahnya. Ia menerima sampai 45 V dan bisa membagi setiap langkah menjadi 32 microstep.

Ia membuat catu logikanya sendiri dari catu motor, jadi tidak punya pin VDD. M0, M1, dan M2 memilih ukuran microstep, dan pin FLT menjadi rendah jika chip mati.

Dipakai saat stepper butuh tegangan lebih tinggi atau gerakan yang lebih mulus.
