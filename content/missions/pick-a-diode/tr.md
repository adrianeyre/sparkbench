## title

Bir diyot seç

## summary

Birçok diyot akımı tek yöne geçirir. Birini bir LED'in önüne koy ve neye mal olduğuna bak.

## complete

Diyot LED'in yanmasına izin verdi ve pilin geriliminden biraz harcadı. 1N4004, 1N4007 ve 1N914 gibi silikon diyotlar yaklaşık 0,7 V harcar. Schottky diyotlar ve germanyum diyot daha azını harcar. Pil ters girmiş olsaydı hangisi olursa olsun onu engellerdi.

## step:add-diode

Tahtada 470 Ω'luk bir direnç ve bir LED var. Kırmızı kablodan dirence, çizgisi dirence bakacak şekilde bir **diyot** ekle. **1N4007** iyi bir başlangıçtır. **1N4004**, **1N914**, **UF4007**, **Schottky diyot** ya da **germanyum diyot** da olur.

## step:light-led

**LED**'i dirençten sonra ekle; uzun bacağı dirençin yanında, kısa bacağı − ucuna olsun. **Çalıştır**'a bas. LED yanar ve diyot gerilimden biraz harcar.

## hint:needs-diode

**Parçalar** çekmecesinden bir diyot sürükleyip tahtaya bırak. Her türü olur.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:diode-not-in-place

Diyot + ucundan dirence doğru bakmalı: çizgisi (katot) direncin yanında olmalı.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükleyip tahtaya bırak.

## hint:led-not-in-place

Diyot, direnç ve LED tek bir döngü oluşturmalı: +, diyot, direnç, LED, −.

## hint:led-current

LED akımı henüz doğru değil.

## hint:led-dark

LED sönük. Diyotun ve LED'in doğru yönde olduğunu kontrol et.

## hint:diode-drop

Diyotun gerilimi beklediğimiz gibi değil.

## hint:diode-backwards

Diyot iletmiyor. Çizgisi (katot) dirence bakmalı, pilden uzağa.

## hint:diode-too-much

Diyot çok fazla gerilim harcıyor. Doğru yönde mi?

## deeper:diode-families

Silikon bir doğrultucu diyot (1N4004, 1N4007) yaklaşık 0,7 V alır ve güç için yapılmıştır. Küçük bir sinyal diyotu (1N914) aşağı yukarı aynısını alır ama daha hızlı anahtarlar. Hızlı bir diyot (UF4007) daha da hızlı anahtarlar. Schottky diyot (1N5822, BAT85) yalnızca yaklaşık 0,2 ila 0,4 V harcar, bu yüzden düşük gerilimlere uygundur. Germanyum diyot yaklaşık 0,3 V alır. Hepsi akımı ters yönde engeller.
