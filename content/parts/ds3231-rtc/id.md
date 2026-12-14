<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS3231** adalah jam waktu nyata yang presisi. Seperti DS1307, ia menyimpan tanggal dan waktu dan memberitahu papan lewat I2C di alamat 0x68, dan baterai koin CR2032 membuatnya terus menghitung saat daya mati. Kristalnya ada di dalam chip dan dijaga tetap akurat saat suhu berubah, jadi ia hanya melenceng sekitar semenit setahun.

Ia juga punya termometer, dibaca dalam seperempat derajat, dan dua alarm. Saat waktu alarm tiba, Pin INT/SQW-nya menjadi LOW sampai Program menghapusnya, yang bisa membangunkan papan atau menyalakan buzzer. Kalau diatur sebaliknya, Pin yang sama memberi gelombang persegi. Pin 32K memberi 32,768 kHz yang stabil.

Ia bekerja pada 3,3 V atau 5 V. Tanpa baterainya, ia lupa waktu saat daya putus dan memberi tahu: `lostPower()` bernilai true sampai Program mengatur waktu lagi.

Cocok untuk jam akurat, jam alarm, dan pencatat yang memberi cap waktu pada setiap pembacaan.
