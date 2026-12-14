<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Display 7-segmen 4 digit** memuat empat digit dalam satu blok, hanya dengan 12 pin. Pada versi anoda bersama ini, setiap digit punya pin bersamanya sendiri (D1 sampai D4), yang tersambung ke anoda kedelapan LED-nya. Pin segmen (a sampai g dan dp) dipakai bersama oleh keempat digit.

Itulah bedanya dengan versi katoda bersama: di sini sebuah digit dipilih dengan membuat pinnya **tinggi**, dan sebuah segmen menyala saat pinnya dibuat **rendah**. Program yang ditulis untuk yang satu tidak akan menampilkan hal yang benar di yang lain sampai levelnya ditukar.

Untuk menampilkan empat digit yang berbeda, lakukan **multiplexing**: pilih satu digit, atur segmennya, tunggu beberapa milidetik, lalu pindah ke digit berikutnya. Jika dilakukan cukup cepat, matamu memadukannya menjadi angka yang tetap. Pasang resistor di setiap pin segmen.

Display ini dipakai untuk jam, pengatur waktu, dan penghitung.
