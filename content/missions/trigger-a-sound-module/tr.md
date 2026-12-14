## title

Bir ses modülünü tetikle

## summary

Bazı modüller bir tetikleyici bekler. Bir düğmeye basmak, bir ses efektleri modülünün ya da davulun bir kez çalmasını sağlar.

## complete

Düğmeye bastığında modül bir kez çalar. Düğme yukarıdayken modülün içindeki zayıf bir direnç TRIG’i 0 V’ta tutar. Düğmeye basmak TRIG’i +’ya bağlar, böylece yükselir ve modül sesini başlatır. Kapı zili, davul, bas davul pedi ya da lazer modülü hep aynı şekilde çalışır.

## step:add-module

**Tetiklemeli bir ses modülü** ekle. **Ses efektleri modülü** iyi bir başlangıç. **Kapı zili**, **Davul modülü**, **Bas davul pedi** ya da **Lazer sesi modülü** de olur. VCC bacağı kırmızı tele, GND bacağı siyah tele gider. TRIG bacağını şimdilik kendi sütununda bırak.

## step:add-button

Kırmızı telden modülün TRIG bacağına bir **basmalı düğme** ekle. **Çalıştır** düğmesine bas, sonra düğmeyi seç ve **Basılı tut** kullan.

## hint:needs-module

**Tetiklemeli bir ses modülü**nü **Parçalar** çekmecesinden sürükle.

## hint:short-circuit

- ve − tarafları doğrudan birbirine bağlı. Onları bağlayan kabloyu çıkar.

## hint:module-power

Modülün VCC bacağı kırmızı telle aynı sütunda olmalı.

## hint:module-ground

Modülün GND bacağı siyah telle aynı sütunda olmalı.

## hint:needs-button

Bir **basmalı düğme**yi **Parçalar** çekmecesinden sürükle.

## hint:trigger-low

Tetikleyici hâlâ alçak. Düğmeyi **Basılı tut** ile basılı tut ve +’yı TRIG bacağına bağladığını kontrol et.

## deeper:edge-trigger

Bu modüller yükselen kenarda, yani TRIG alçaktan yükseğe geçtiği anda başlar. Sonra hemen bıraksan bile sonuna kadar çalarlar. İçerideki zayıf direnç TRIG’i 0 V’ta tutar, böylece giriş asla havada kalmaz ve modül kendi kendine çalmaz.
