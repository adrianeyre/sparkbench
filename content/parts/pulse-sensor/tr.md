<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Nabız algılayıcısı**, yan yana yeşil bir LED ve bir ışık algılayıcısı olan küçük yuvarlak bir disktir. Üzerine bir parmak ucu bastırın, yeşil ışık deriye parlar; her kalp atışında parmaktaki kan biraz şişer ve daha çok ışık emer, bu yüzden algılayıcıya daha az ışık döner.

Sinyal kablosu (S), üzerinde hiçbir şey yokken beslemenin yarısında duran analog bir voltaj verir; bir parmak konunca beslemenin yaklaşık üçte biri kadar yükselip alçalır: her atışta hızlı bir yükseliş, daha yavaş bir düşüş ve kalp kapakçığı kapanırken küçük bir tümsek (dikrotik çentik). Üç uçla bağlanır: S, + (3 ile 5 V) ve −. Dakikadaki atış sayısını bulmak için S'yi saniyede yaklaşık 50 kez analogRead ile okuyun ve tepeleri sayın.

Kalp atışı izleyicileri ve fitness projeleri için uygundur. Yalnızca öğrenmek içindir, tıbbi kullanım için değildir.
