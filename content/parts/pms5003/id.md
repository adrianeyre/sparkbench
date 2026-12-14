<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PMS5003** menghitung partikel di udara. Kipas kecil menyedot udara lewat kotak logamnya melewati sinar laser, dan sensor cahaya menghitung kilatan saat butiran debu, asap, dan serbuk sari melayang lewat. Dari hitungan itu, ia menghitung PM1.0, PM2.5, dan PM10: massa partikel yang lebih kecil dari 1, 2,5, dan 10 per seribu milimeter dalam setiap meter kubik (µg/m³).

Ia mengirim pesan 32 byte lewat serial pada 9600 baud sekali setiap detik (mode aktif), atau saat diminta (mode pasif). Kipasnya butuh 5 V, tetapi pin serialnya memakai 3,3 V. SET rendah membuatnya tidur; RESET rendah memulainya ulang. Setelah dinyalakan atau bangun, kipasnya butuh sekitar 30 detik untuk stabil sebelum bacaannya benar.

Cocok untuk pemantau kualitas udara yang memperingatkan tentang asap, serbuk sari, atau asap kendaraan.
