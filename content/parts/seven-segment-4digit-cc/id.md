<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Display 7-segmen 4 digit** memuat empat digit dalam satu blok, hanya dengan 12 pin. Pada versi katoda bersama ini, setiap digit punya pin bersamanya sendiri (D1 sampai D4), yang tersambung ke katoda kedelapan LED-nya. Pin segmen (a sampai g dan dp) dipakai bersama oleh keempat digit.

Jadi kamu tidak bisa menyalakan keempat digit sekaligus dengan angka yang berbeda. Sebagai gantinya kamu melakukan **multiplexing**: tarik pin satu digit ke rendah, atur segmen untuk angkanya, tunggu beberapa milidetik, lalu pindah ke digit berikutnya. Jika dilakukan cukup cepat, matamu memadukan kedipan-kedipan itu dan keempat digit tampak menyala. Ini disebut persistensi penglihatan.

Pasang resistor di setiap pin segmen, bukan di pin digit, agar setiap segmen mendapat arus aman yang sama. Setiap digit hanya menyala seperempat waktu, jadi tampak sedikit lebih redup daripada satu digit tunggal.

Display ini dipakai untuk jam, pengatur waktu, dan penghitung.
