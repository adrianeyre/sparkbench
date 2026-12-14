<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala Digispark** adalah papan mungil yang dibuat di sekitar ATtiny85, chip delapan pin. Ia tidak punya soket USB: ujung papannya dibentuk seperti colokan USB, jadi bisa langsung dimasukkan ke komputer.

Ia punya enam pin, P0 sampai P5, dan tidak punya port serial. Sebagai gantinya, library DigiKeyboard menjadikannya **keyboard USB**: Program bisa mengetik teks dan menekan tombol di komputer. DigiKeyboard.delay menunggu sambil menjaga USB tetap hidup.

P3 dan P4 membawa sinyal USB; P3 punya pull-up 1,5 kΩ, jadi terbaca HIGH saat tidak ada yang tersambung. LED-nya ada di P1. Beri daya dari USB, atau dengan 7–16 V di VIN.
