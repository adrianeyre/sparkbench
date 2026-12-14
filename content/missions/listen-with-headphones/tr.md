## title

Kulaklıkla dinle

## summary

Kulaklıklar o kadar hassastır ki zayıf bir sinyal yeter. Bir direnç 555’i güvende tutar.

## complete

Kulaklığında notayı duyabiliyorsun. 1 kΩ’luk direnç akımı düşük tutar, yaklaşık 5 mA; bu 16 Ω’luk bir kulaklık bobini için fazlasıyla yeter. Bir zil bu kadar azla sessiz kalırdı. Bu kadar hafif bir bobin küçük bir itmeyle bile ses verir.

## step:add-resistor

555 zamanlayıcı hazır ve bir nota çalıyor. Zamanlayıcının çıkışından (3. pin) boş bir sütuna bir **direnç** ekle. 1 kΩ değeri tam uygun.

## step:add-phones

Direncin boş bacağından − rayına **kulaklık** ekle. Bir **kulak içi kulaklık** da olur. + bacağı dirence gider. **Çalıştır** düğmesine bas.

## hint:needs-resistor

Bir **direnç**’i **Parçalar** çekmecesinden sürükle. Değeri 1 kΩ.

## hint:short-circuit

- ve − tarafları doğrudan birbirine bağlı. Onları bağlayan kabloyu çıkar.

## hint:resistor-not-on-output

Direncin bir bacağı, zamanlayıcının çıkışı olan 3. pinle aynı sütunda olmalı.

## hint:needs-phones

**Kulaklık** ya da **kulak içi kulaklık**’ı **Parçalar** çekmecesinden sürükle.

## hint:phones-not-in-chain

Zincir şöyle gitmeli: 3. pin, direnç, kulaklığın + bacağı, kulaklığın − bacağı, − rayı.

## hint:keep-running

Devreyi biraz daha çalışır durumda tut.

## hint:no-sound

Neredeyse hiç akım geçmiyor. Kulaklığın bacaklarını ve direnci kontrol et.

## hint:stuck-on

Akım sürekli geçiyor. Zamanlayıcının kondansatörü olup olmadığını kontrol et.

## deeper:sensitive-coil

Kulaklık 16 Ω, kulak içi kulaklık ise yaklaşık 32 Ω’dur. 1 kΩ’luk dirençle akım

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

Kulaklığın uçlarındaki gerilim yalnızca yaklaşık 70 mV. Bu kadar hafif bir bobin minik bir koniyi oynatır; kulağının ihtiyacı olan tek şey bu.
