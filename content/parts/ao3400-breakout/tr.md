<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AO3400**, minicik bir N kanallı MOSFET'tir. O kadar küçüktür ki küçük bir ara karta oturur, böylece onu daha büyük bir parça gibi takabilirsiniz. Başlık pinleri kapı, kaynak ve akaçtır.

Kapıda yalnızca 2,5 V ile tamamen açılır. Bu da onu ESP32 ya da Pico gibi 3,3 V kartlar için iyi bir eş yapar. Birkaç amperi anahtarlayabilir.

Kaynağı toprağa, yükü de akaç ile + arasına bağlayın. Kapıdan kaynağa 10 kΩ'luk bir direnç ekleyin.

Kapıyı 12 V'un altında tutun, yoksa içerideki ince kapı bozulur.
