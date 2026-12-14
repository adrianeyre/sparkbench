<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HM-10** adalah modul serial Bluetooth Low Energy (BLE, atau Bluetooth 4.0). Seperti HC-05, ia meneruskan port serial papan pada 9600 baud ke ponsel, atau ke HM-10 lain, tetapi ia memakai jenis Bluetooth hemat energi yang lebih baru, yang diajak bicara ponsel lewat aplikasi dan memakai daya jauh lebih sedikit.

Karena BLE adalah jenis radio yang berbeda, HM-10 tidak bisa tersambung ke HC-05 atau HC-06. Ia punya enam Pin: STATE (HIGH selama tersambung), VCC, GND, TXD, RXD, dan BRK. Menarik BRK ke LOW memutus sambungan. VCC menerima 3,6 sampai 6 V dan RXD serta TXD bekerja pada 3,3 V, jadi TX papan 5 V butuh pembagi tegangan.

Ia menjawab perintah AT selama tidak ada yang tersambung: `AT+NAME?` memberi OK+NAME: dan namanya, dan `AT+ROLE1` menjadikannya central (master) yang menyambung ke HM-10 lain dengan nama yang sama. Cocok untuk aplikasi ponsel dan proyek bertenaga baterai.
