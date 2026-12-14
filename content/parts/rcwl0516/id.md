<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RCWL-0516** adalah sensor gerak radar gelombang mikro. Ia memancarkan sinyal radio lemah sekitar 3 GHz dan mendengarkan perubahan frekuensi kecil yang disebabkan orang bergerak. Ia bisa menembus dinding tipis, plastik, dan kayu, jadi bisa disembunyikan di dalam kotak.

Ia ada di papan hijau panjang dengan lima pin: 3V3, GND, OUT, VIN, dan CDS. Beri daya dari VIN dengan 4 sampai 28 V; pin 3V3 mengeluarkan 3,3 V milik papan untuk beban kecil. OUT menjadi tinggi, pada 3,3 V, saat ia melihat gerakan, dan tetap tinggi sekitar 2 s setelah gerakan berhenti. Tarik CDS ke rendah untuk mematikan pendeteksian, seperti yang dilakukan sensor cahaya yang dipasang di situ saat siang.

Jangkauannya sekitar 7 m dan ia tidak bisa tahu seberapa jauh gerakannya. Cocok untuk sensor gerak tersembunyi, lampu otomatis, dan alarm.
