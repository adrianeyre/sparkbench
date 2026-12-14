<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul relai 4 kanal** punya empat relai, masing-masing dengan masukannya sendiri. Ia membuat papan bisa menyalakan lampu, pompa, dan beban lain.

Sambungkan VCC ke 5 V, GND ke GND, dan IN1 sampai IN4 ke Pin papan. Masukannya aktif rendah: atur sebuah Pin menjadi LOW dan relainya berbunyi klik menyala. LED merahnya juga menyala.

Setiap relai punya tiga terminal sekrup. COM tersambung ke NC saat relai mati, dan ke NO saat relai menyala.

Masukannya melewati opto-isolator. Jumper JD-VCC menyambungkan catu daya relai ke VCC. Lepaskan jumper itu dan beri daya JD-VCC dari 5 V tersendiri untuk menjaga relai tetap terpisah dari papan.
