<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Susunan sensor garis 5 kanal** adalah papan dengan lima sensor pemantul berjajar di sepanjang tepi depannya, semuanya menghadap ke bawah. Masing-masing menyinari lantai dengan cahaya inframerah dan mengukur berapa banyak yang kembali, sehingga robot bisa tahu di mana garis gelap berada di bawahnya: di kiri, di tengah, atau di kanan.

Setiap kanal punya dua keluaran. Keluaran analognya (A1 sampai A5) adalah tegangan yang naik di atas permukaan gelap dan turun di atas permukaan terang. Keluaran digitalnya (D1 sampai D5) berasal dari komparator: menjadi tinggi di atas garis gelap dan rendah di atas lantai terang, dan LED kecil kanal itu menyala selama ia melihat permukaan terang. Trimmer biru mengatur kepekaan: putar naik dan lebih banyak permukaan dianggap gelap. Beri daya dari 3,3 V atau 5 V; keluarannya naik sampai tegangan catu.

Dipakai pada robot pengikut garis: baca lima keluaran digital untuk mengarah ke garis, atau keluaran analog untuk menemukan tengahnya dengan lebih tepat.
