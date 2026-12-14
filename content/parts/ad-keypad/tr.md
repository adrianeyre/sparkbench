<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AD tuş takımı**, 5 düğmeyi tek bir analog Pine koyar. Düğmelerin arkasında bir direnç zinciri vardır, bu yüzden her düğme OUT'u kendi gerilimine çeker.

Hiçbir düğmeye basılmadığında OUT beslemededir ve analogRead 1023 verir. Düğme 1 onu neredeyse 0'a kadar çeker. Diğer düğmeler yaklaşık 145, 330, 505 ve 740 verir. Program OUT'u okur ve değerin hangi aralıkta olduğuna bakar.

İki düğmeye birlikte basılırsa, zincirin başına en yakın olan kazanır.

Tezgâh'ta, bir düğmeyi basılı tutmak için Çalıştır sırasında ona basın.
