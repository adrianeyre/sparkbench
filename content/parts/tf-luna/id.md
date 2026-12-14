<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TF-Luna** adalah lidar kecil: ia mengirim pulsa cahaya inframerah yang tidak terlihat dan mengukur waktu kembalinya untuk mengukur jarak dari **0,2 sampai 8 m**, 100 kali per detik. Ia juga melaporkan seberapa kuat pantulannya dan suhunya sendiri.

Kabel enam jalurnya berisi 5V, RXD/SDA, TXD/SCL, GND, CONFIG, dan MUX. Ia bekerja dari 3,7 V sampai 5,2 V, tetapi jalur sinyalnya 3,3 V. Dengan CONFIG dibiarkan terbuka, ia mengirim frame 9 byte di TXD pada 115200 baud (dimulai dengan 0x59 0x59). Dengan CONFIG disambung ke GND, ia berubah menjadi perangkat I2C di alamat 0x10; ia tidak punya pull-up sendiri, jadi bus-nya butuh pull-up.

Cocok untuk sensor parkir, drone yang menjaga ketinggiannya, dan robot yang memetakan ruangan. Pada robot di Arena, ia mengukur jarak sebenarnya di depannya.
