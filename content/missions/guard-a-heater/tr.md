## title

Bir ısıtıcıyı otomatik sigortayla koru

## summary

Bir ısıtıcının faz teline uygun değerde bir otomatik sigorta (MCB) tak.

## complete

MCB, ısıtıcının tüm 8,7 A’ini taşıyor. Anma akımı bunun üstünde, bu yüzden açık kalıyor. Akım hiç anma akımının çok üstüne çıksaydı atardı. Gerçek şebeke elektriğiyle asla çalışma: bu bir simülasyon.

## step:wire-the-mcb

Bir **MCB** ekle. Kaynağın L’sini **in** terminaline, **out** terminalini de ısıtıcının L’sine bağla.

## step:pick-a-rating

MCB’yi seç ve anma akımının en az 10 A olduğunu kontrol et. Isıtıcı yaklaşık 8,7 A çeker. **Çalıştır**’a bas.

## tip:wire-the-mcb

MCB faz teline, ısıtıcıdan önce girer.

## tip:pick-a-rating

Gerekirse MCB’nin anma akımı ayarını değiştir, sonra Çalıştır’a bas.

## hint:mcb-in

Kaynağın L’sini MCB’nin in terminaline bağla.

## hint:mcb-out

MCB’nin out terminalini ısıtıcının L’sine bağla.

## hint:rating-low

Anma akımı ısıtıcı için çok küçük. MCB’yi 10 A ya da daha yükseğe ayarla.

## hint:heater-cold

Isıtıcı akımını çekmiyor. Devre çalışıyor mu?

## deeper:mcb-curve

Bir MCB, anma akımını aştığı anda atmaz. Biraz üstünde ısınıp atması birçok saniye sürer. Büyük bir kısa devre onu hemen attırır. Böylece ısıtıcı sorunsuz açılır, ama bir tel yine de ısınmaz.
