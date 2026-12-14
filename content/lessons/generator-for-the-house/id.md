## title

Generator untuk rumah

## summary

Saat listrik padam lama, generator bisa memberi daya ke rumah. Sakelar pemindah menjaganya tetap aman.

## overview

**Generator** punya mesin yang memutar kumparan di dalam magnet, dan dengan begitu membuat listrik seperti PLN.

Jangan pernah langsung mencolokkan generator ke instalasi rumah. Kalau PLN kembali menyala, keduanya akan saling melawan. Lebih buruk lagi, generator bisa membuat kabel PLN di jalan bertegangan, padahal mungkin ada orang yang sedang bekerja di sana.

Karena itu rumah punya **sakelar pemindah**. Di satu posisi, sakelar menyambungkan rumah ke PLN. Di posisi lain, ke generator. Tidak pernah ke keduanya.

## components

- **Listrik PLN**: dimatikan. Listrik sedang padam.
- **Generator**: berjalan.
- **Sakelar pemindah**: di posisi **PLN**.
- **Lampu**: lampu rumah.

## circuit

Tekan **Jalankan**. PLN mati, jadi rumah gelap.

Pilih sakelar pemindah lalu atur **Posisi** ke **Generator**. Lampu menyala dari generator.

Saat PLN kembali, pindahkan sakelar lagi ke **PLN**. Posisi tengah, **Mati**, tidak menyambungkan rumah ke mana pun.

## maths

Lampu memakai {{ lamp.wattage : W }}. Generator harus memberi setidaknya total daya semua yang berjalan bersamaan di rumah:

$$ P_total = P_lamp + P_fridge + P_kettle $$

Generator kecil 2 kW sanggup untuk lampu dan kulkas, tetapi tidak untuk pemanas air listrik instan.

## deeper:break-before-make

Sakelar pemindah bersifat "putus dulu baru sambung": membuka satu sisi sebelum menutup sisi lain, jadi PLN dan generator tidak pernah tersambung, sesaat pun. Sakelar memindahkan fase dan netral. Sakelar pemindah otomatis (ATS) melakukan hal yang sama sendiri: menyalakan generator saat PLN padam dan beralih kembali saat PLN menyala lagi.
