## title

Lampu saat listrik padam

## summary

Unit baterai cadangan diisi dari PLN. Saat PLN padam, baterai menjaga lampu tetap menyala.

## overview

Saat **listrik padam**, PLN mati. Lampu, kulkas, dan router semuanya berhenti.

**Unit baterai cadangan** mengatasi ini. Selama ada listrik, ia mengisi baterai besar. Baterai memberi daya ke **inverter**, yang membuat listrik seperti PLN untuk lampu.

Saat PLN padam, tidak ada yang berubah bagi lampu. Selama ini lampu sudah berjalan dari baterai. Baterai hanya berhenti diisi.

## components

- **Listrik PLN**: 230 V arus bolak-balik.
- **Unit baterai cadangan**: baterai 24 V dengan pengisi daya. Lampu hijaunya menyala saat mengisi.
- **Inverter**: mengubah arus searah baterai menjadi listrik seperti PLN.
- **Lampu**: 60 W.

## circuit

Tekan **Jalankan**. Lampu menyala, begitu juga lampu pengisian hijau.

Pilih listrik PLN lalu hapus centang **Saklar nyala**, seperti saat listrik padam. Lampu pengisian padam, tetapi lampu tetap menyala.

## maths

Lampu memakai {{ lamp.wattage : W }}. Inverter berefisiensi 90 % dan memakai 10 W untuk dirinya sendiri, jadi baterai memberi:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Baterai 24 V, 100 Ah menyimpan 2,4 kWh, jadi bisa menyalakan lampu ini berjam-jam.

## deeper:ups

UPS komputer bekerja seperti ini. UPS "online" selalu memberi daya ke bebannya lewat inverter, jadi sama sekali tidak ada jeda saat PLN padam. UPS "standby" yang lebih murah memberi daya ke beban dari PLN dan beralih ke inverternya dalam beberapa milidetik saat PLN padam.
