<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SIM800L** adalah ponsel 2G kecil di atas sebuah papan. Program mengirim **perintah AT** kepadanya lewat serial (misalnya `AT+CMGS` untuk mengirim SMS) dan ia bisa mengirim dan membaca **SMS**, melakukan **panggilan**, dan memakai **GPRS** untuk permintaan web. Di sini SMS dan panggilan masuk ke **ponsel tiruan**, dan permintaan web ke **jaringan pura-pura**; jaringan sungguhan tidak pernah dipakai.

Bagian yang sulit adalah dayanya. VCC butuh **3,4–4,4 V**, misalnya dari sel Li-ion atau konverter buck, dan harus memberi **lonjakan 2 A** setiap kali memancar. Pin 3,3 V papan tidak sanggup, jadi tegangannya turun dan modul mengalami **brownout** lalu menyala ulang. **5 V merusaknya.** Pasang kapasitor besar (sekitar 1000 µF) di antara VCC dan GND untuk membantu saat lonjakan.

RXD dan TXD-nya memakai logika **2,8 V**: Pin papan 3,3 V cocok dengannya; dari papan 5 V, turunkan TX dengan pembagi tegangan. Pakai Stimulus **Sinyal seluler** untuk melemahkan sinyal; pada 0 ia tidak bisa menemukan jaringan. Cocok untuk alarm yang mengirimimu SMS, sakelar jarak jauh, dan pelacak yang jauh dari Wi-Fi.
