<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Saklar thumbwheel BCD** menampilkan satu angka dari 0 sampai 9. Klik + atau − untuk mengubahnya. Keempat pinnya memberi angka itu sebagai bilangan biner: pin 1, pin 2, pin 4, dan pin 8.

Setiap bit yang aktif menyambungkan pinnya ke pin bersama C. Sambungkan C ke GND dan pakai INPUT_PULLUP, supaya bit yang aktif terbaca LOW.

Jumlahkan nilai pin-pin yang terbaca LOW untuk mendapatkan angkanya. Untuk 6, pin 2 dan 4 terbaca LOW.
