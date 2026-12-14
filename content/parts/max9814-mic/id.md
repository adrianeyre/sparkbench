<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul mikrofon MAX9814** adalah mikrofon dengan kendali penguatan otomatis (AGC): ia menurunkan penguatannya sendiri untuk suara keras dan menaikkannya untuk suara pelan, sehingga keluarannya tetap kira-kira sama besarnya. Itu cocok untuk merekam suara orang, tetapi kurang bagus untuk membedakan suara keras dari yang pelan.

Pin-pinnya adalah AR, OUT, GAIN, VDD (2,7–5,5 V), dan GND. OUT diam di 1,25 V dan berayun paling banyak sekitar 1 V ke masing-masing arah. GAIN mengatur penguatan terbesar: terbuka 60 dB, ke GND 50 dB, ke VDD 40 dB. AR mengatur seberapa cepat penguatan berubah; biarkan terbuka.

Atur **Tingkat suara** (dB) dan **Nada suara** saat simulasi berjalan; baca OUT di Pin analog seperti pada MAX4466.
