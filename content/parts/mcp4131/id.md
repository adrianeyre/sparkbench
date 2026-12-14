<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4131** adalah potensiometer digital. Ia punya lintasan resistor dari P0A ke P0B dan wiper, P0W, yang bergeser di sepanjangnya, persis seperti kenop. Papan menggeser wiper lewat SPI, bukan dengan tangan. Ada 129 posisi: 0 menaruh wiper di P0B dan 128 di P0A, dan ia mulai di tengah. Seluruh lintasan bernilai 5 kΩ, 10 kΩ, 50 kΩ, atau 100 kΩ, dipilih lewat pengaturan Hambatan komponen itu.

Ini chip 8 pin. CS, SCK, dan SDI/SDO adalah pin SPI-nya, dan VSS serta VDD memberinya daya dari 1,8 V sampai 5,5 V. Untuk mengatur wiper, tarik CS ke LOW dan kirim dua byte: 0x00, lalu posisinya. Satu byte 0x04 menggesernya satu langkah naik, dan 0x08 satu langkah turun. Ujung-ujung lintasannya harus tetap berada di antara VSS dan VDD.

Pakai saat program yang harus memutar kenop: pengatur volume, kontras layar, atau penguatan sebuah penguat.
