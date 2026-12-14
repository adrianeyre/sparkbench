## title

Düzenlenmiş güç

## summary

7805 regülatör, kaba bir beslemeyi sabit 5 V'a çevirir.

## overview

Pil sabit bir gerilim vermez. Boşalırken gerilimi yavaş yavaş düşer. Prize takılan bir besleme de dalgalanabilir. Birçok devre her zaman aynı gerilime ihtiyaç duyar.

**Gerilim regülatörü** bunu çözer. 7805 daha yüksek bir gerilim alır ve giriş 5 V'un biraz üstünde kaldığı sürece sabit 5 V verir.

Bunun bir bedeli var. Regülatör fazla gerilimi sadece tutar. Bu fazlalığı ısıya çevirir. Buna **boşa giden güç** denir. Giriş ile çıkış arasındaki fark ne kadar büyükse o kadar çok ısı olur.

Regülatörün bir **dropout** değerine de ihtiyacı var. Giriş çıkıştan biraz yüksek olmalı, yoksa çıkış da düşer.

## components

- **DC besleme**: başlangıçta 9 V. Değiştirebilirsin.
- **Kondansatör**: girişte 100 µF. Ani değişiklikleri yumuşatır.
- **7805 regülatör**: üç pin. Giriş, toprak ve sabit 5 V çıkış.
- **Küçük kondansatör**: çıkışta 100 nF. Çıkışı sakin tutar.
- **Direnç**: 330 Ω, LED güvende kalsın diye.
- **LED**: yeşil. Yük odur.

## circuit

**Çalıştır**'a bas. Yeşil LED sabit 5 V ile yanar.

Beslemeyi seç ve **Gerilim**'ini değiştir. 12 V'ta LED tıpatıp aynı görünür. Regülatör bunu başarır.

Şimdi 5 V'a düşür. LED sönükleşir. Giriş, regülatörün 5 V tutması için çok düşük. İşte dropout budur.

## maths

LED'in üzerinde yaklaşık 2 V var. Geri kalanı direncin üzerinde:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Şu anda {{ I(led-resistor) }} akıyor. Regülatör fazla gerilimi düşürür. Şunu boşa harcar:

$$ P = (Vin − 5) × I $$

Girişte {{ supply.voltage }} varken bu yaklaşık {{ (supply.voltage - 5) * I(led-resistor) : W }} eder. Yüke yalnızca {{ 5 * I(led-resistor) : W }} ulaşır.

## deeper:dropout

7805'in girişinde, verdiğinden yaklaşık 2 V fazlası gerekir. Yani 7805'e en az 7 V giriş lazım. **Düşük dropout'lu** regülatörün ise yalnızca birkaç desivolt fazlası yeter. Bu yüzden pillerle kullanılırlar: pil boşalırken çalışmaya devam ederler ve daha az güç harcarlar.
