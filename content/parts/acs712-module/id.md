<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ACS712** mengukur arus dengan efek Hall: arus mengalir lewat jalur tembaga tebal di dalam chip, dan sebuah sensor di sampingnya mengukur medan magnet yang dihasilkannya. Jalur itu terisolasi dari bagian chip lainnya, jadi rangkaian yang diukur tetap terpisah dari papan.

Arus mengalir lewat terminal sekrup, dari **IP+** ke **IP−**. Keluarannya berada di setengah tegangan catu saat tidak ada arus, dan bergeser 185 mV untuk setiap ampere: naik untuk arus ke satu arah dan turun untuk arah lainnya. Papan membacanya di pin analog.

Dipakai untuk mengukur arus sampai 5 A pada pemantau motor dan pengisi daya.
