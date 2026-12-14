<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul GPS NEO-6M** menghitung di mana ia berada dari sinyal satelit di atasnya. Sekali per detik ia mengirim apa yang ia tahu sebagai baris teks yang disebut kalimat NMEA lewat serial pada 9600 baud: waktu, tanggal, lintang dan bujur, dan berapa satelit yang ia lihat. Setiap kalimat dimulai dengan `$` dan diakhiri checksum, misalnya `$GPRMC,093000.00,A,5130.04200,N,…`.

Ia ada di papan kecil dengan antena patch persegi cokelat muda, yang harus menghadap langit. Sambungkan TX-nya ke RX papan (dan RX-nya ke TX papan kalau kamu ingin mengirim pengaturan), lalu sambungkan ground. Pustaka seperti TinyGPS++ di C atau micropyGPS di Python membaca kalimat itu untukmu.

Di simulator, kamu memilih di mana ia berada dengan Stimulus **Lintang** dan **Bujur**, serta berapa satelit yang ia lihat. Sampai **Posisi satelit** menyala (dan ia melihat paling sedikit tiga), ia mengirim waktu tetapi tidak lokasi, seperti yang asli di dalam ruangan.

Cocok untuk pelacak, peta, spidometer, dan jam yang mengatur diri dari satelit.
