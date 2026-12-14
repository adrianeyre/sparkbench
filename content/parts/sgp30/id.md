<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SGP30** memberi tahu seberapa segar udara. Ia punya pelat panas mungil yang hambatannya berubah saat gas menyentuhnya. Dari situ ia memperkirakan dua angka: eCO₂, kadar karbon dioksida setara dalam ppm (sekitar 400 di luar ruangan, lebih dari 1000 di ruangan pengap), dan TVOC, total gas lain seperti bau dan pelarut, dalam ppb.

Ia punya empat pin: VIN, GND, SCL, dan SDA, dengan regulator untuk 3,3 V atau 5 V. Ia menjawab di alamat I2C 0x58. Pelat panasnya menarik sekitar 48 mA, jauh lebih besar daripada kebanyakan sensor.

Setelah papan menyalakannya, SGP30 membaca 400 ppm dan 0 ppb tetap selama 15 detik pertama selagi pelat memanas. Setelah itu ia harus dibaca sekali per detik, agar ia bisa melacak seperti apa udara bersih.
