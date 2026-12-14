<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**5 kanallı çizgi sensörü dizisi**, ön kenarı boyunca bir sıra halinde, hepsi aşağı bakan beş yansıtmalı algılayıcısı olan bir karttır. Her biri yere kızılötesi ışık tutar ve ne kadarının geri geldiğini ölçer, böylece bir robot koyu bir çizginin altında nerede olduğunu anlayabilir: solda, ortada ya da sağda.

Her kanalın iki çıkışı vardır. Analog çıkışı (A1'den A5'e), koyu bir yüzeyde yükselen, açık bir yüzeyde düşen bir gerilimdir. Dijital çıkışı (D1'den D5'e) bir karşılaştırıcıdan gelir: koyu bir çizgi üzerinde yüksek, açık bir zeminde düşük olur ve kanalın küçük LED'i açık renkli bir yüzey gördüğünde yanar. Mavi trimmer hassasiyeti ayarlar: yükseltirseniz daha fazla yüzey koyu sayılır. 3,3 V ya da 5 V ile besleyin; çıkışlar beslemeye kadar salınır.

Çizgi izleyen robotlarda kullanılır: çizgiye doğru yönelmek için beş dijital çıkışı ya da ortasını daha tam bulmak için analog çıkışları okuyun.
