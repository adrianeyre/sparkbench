<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU6050** adalah sensor gerak enam sumbu: akselerometer tiga sumbu, yang merasakan arah tarikan gravitasi dan karena itu seberapa miring papan, dan giroskop tiga sumbu, yang mengukur seberapa cepat ia berputar. Ia juga punya sensor suhu, dan mengirim semuanya ke papan lewat I2C.

Ia ada di papan biru kecil dengan delapan pin: VCC, GND, SCL, SDA, XDA, XCL, AD0, dan INT. Papan ini punya regulator 3,3 V dan pull-up sendiri, jadi bekerja dari 3,3 V atau 5 V. Biarkan AD0 terbuka atau rendah dan ia menjawab di alamat 0x68; ikat AD0 ke tinggi dan ia menjawab di 0x69, jadi dua bisa berbagi satu bus. INT menjadi tinggi saat chip punya kabar untuk papan, seperti gerakan mendadak. XDA dan XCL untuk sensor kedua yang jarang kamu pakai.

Chip bangun dalam keadaan tidur: begin() dari pustaka membangunkannya. Akselerometernya membaca sampai ±2 g secara bawaan, giroskopnya sampai ±250 °/s. Cocok untuk robot penyeimbang, waterpas, pengendali gestur, dan penghitung langkah.
