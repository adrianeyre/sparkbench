## title

Gözleyen bir sundurma lambası

## summary

Bir hareket sensörlü anahtarı bir lambaya bağla, biri kıpırdayınca yansın.

## complete

Hareket sensörlü anahtar, hareket gördüğü sürece lambayı yaktı, sonra bekletme süresi boyunca yanık tuttu ve bıraktı. Gerçek şebeke elektriğiyle asla çalışma: bu bir simülasyon.

## step:wire-the-pir

**Hareket sensörlü anahtar** ekle. Beslemenin L’sini onun **L**’sine, **Lout**’unu da lambanın L’sine bağla.

## step:someone-moves

**Çalıştır** düğmesine bas. Hareket sensörlü anahtarı seç ve **Hareket**’ini aç. Lamba yanar.

## step:they-leave

Hareketi kapat. Lamba 2 saniyelik bekletme süresi boyunca yanık kalır, sonra söner.

## tip:wire-the-pir

Hareket sensörlü anahtar, duvar anahtarı gibi faz teline girer.

## tip:someone-moves

Önce Çalıştır düğmesine bas. Sonra hareket sensörlü anahtarın hareketini aç.

## tip:they-leave

Hareketi kapat ve devreyi birkaç saniye çalışır durumda tut.

## hint:pir-live

Beslemenin L’sini hareket sensörlü anahtarın L’sine bağla.

## hint:pir-lamp

Hareket sensörlü anahtarın Lout’unu lambanın L’sine bağla.

## hint:lamp-dark

Lamba yanmıyor. Devre çalışıyor mu ve hareket açık mı?

## hint:lamp-still-lit

Lamba hâlâ yanıyor. Hareketi kapat ve çalıştırmaya devam et.

## deeper:hold-time

Bir PIR sensörü, biri hareket ettiğinde ısı değişimlerini görür. Kıpırdamadan duran biri görüşünden kaybolabilir, bu yüzden anahtar son harekette sonra ışığı bir süre yanık tutar. Gerçekleri bu süreyi ayarlamana izin verir.
