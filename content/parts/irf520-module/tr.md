<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRF520 modülü**, küçük bir kart üzerindeki bir MOSFET'tir. Bir motoru, lambayı ya da LED şeridini anahtarlar.

SIG'i bir kart Pinine, GND'yi GND'ye bağlayın. Beslemenizi VIN ve GND'ye, yükü de V+ ve V−'ye bağlayın.

IRF520'nin tamamen açılması için SIG'de yaklaşık 5 V gerekir. 3,3 V bir karttan zar zor açılır: yalnızca birkaç miliamper akar ve motor neredeyse hiç kıpırdamaz. 3,3 V bir kart için onun yerine mantık seviyeli bir MOSFET kullanın.

LED'i SIG'in ne zaman açık olduğunu gösterir.
