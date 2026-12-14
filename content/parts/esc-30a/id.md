<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ESC** (pengendali kecepatan elektronik) menggerakkan motor brushless dari baterai.

Ia menerima pulsa servo, jadi pakai pustaka Servo. Pulsa 1 ms berarti berhenti, dan 2 ms berarti kecepatan penuh.

Saat dinyalakan, ia memainkan tiga nada yang naik. Lalu ia menunggu pulsa berhenti sebelum mau berjalan. Ini disebut arming. Kalau ia melihat kecepatan penuh lebih dulu, ia berbunyi bip dan tetap mati.

Kabel 5V-nya adalah BEC: catu 5 V yang bisa memberi daya papanmu.
