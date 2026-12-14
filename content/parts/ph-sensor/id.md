<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Probe pH dan papannya** mengukur seberapa asam atau basa air. Probenya adalah elektroda kaca pada kabel ke soket BNC; papannya mengubah tegangannya yang mungil menjadi tegangan yang bisa dibaca papan di PO: sekitar 2,5 V pada pH 7 (netral), 0,18 V lebih tinggi untuk setiap satuan pH yang lebih asam dan 0,18 V lebih rendah untuk setiap satuan yang lebih basa, dengan catu 5 V.

Enam Pin header-nya adalah TO, DO, PO, G, G, dan V+. Sambungkan V+ ke 5 V, salah satu G ke ground, dan PO ke Pin analog; hitung pH-nya sebagai 7 + (2,5 − volt) ÷ 0,18. TO memberi tegangan dari termistor yang naik saat air menghangat, dan DO menjadi tinggi begitu pH mencapai batas yang kamu atur dengan trimmer papan (Pengaturan **Batas pH**).

Atur **pH** air (0–14) dan **Suhu** saat simulasi berjalan. Probe sungguhan perlu dikalibrasi dalam larutan penyangga; di sini kurvanya tepat.
