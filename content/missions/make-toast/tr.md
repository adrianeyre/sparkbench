## title

Ekmek kızart

## summary

Ekmek hazır olunca makinenin bir kez kapanması için bir kesici kullan.

## complete

Bir ekmek kızartma makinesi yaptın. 150 °C’ye kadar ısınır, sonra kesici açılır ve açık kalır, tıpkı fırlayan ekmek gibi. Bu bir simülasyondur. Gerçek şebeke tesisatında asla çalışmayın: bu, yetkili bir elektrikçinin işidir.

## step:add-cut-out

Kahverengi faz kablosuna bir **termostat** ekle. **İşlev** değerini **Bir kez kes**, **Ayar sıcaklığı** değerini 150 °C yap.

## step:add-element

Kesiciden mavi nötre bir **ısıtıcı rezistans** ekle. **En yüksek sıcaklık** değerini 250 °C, **Isınma süresi** değerini 5 s yap. **Çalıştır** düğmesine bas: ısınır, sonra keser.

## tip:add-cut-out

Bir ucu kahverengi faz kablosunda olan bir termostat ekle ve **İşlev** değerini **Bir kez kes** yap.

## tip:add-element

Bir ısıtıcı rezistans ekle. Fazı kesicinin boştaki ucuna, nötrü mavi nötre gider.

## hint:no-cut-out

Bir ucu kahverengi faz kablosunda olan bir termostat ekle ve **İşlev** değerini **Bir kez kes** yap.

## hint:not-150

Termostatın **Ayar sıcaklığı** değerini 150 °C yap.

## hint:no-heater

Bir ısıtıcı rezistans ekle. Fazı kesicinin boştaki ucuna, nötrü mavi nötre gider.

## hint:never-hot

Rezistans hiç 150 °C’ye ulaşmadı. **En yüksek sıcaklık** değerini 250 °C, **Isınma süresi** değerini 5 s yap.

## hint:never-cut-out

Rezistans hâlâ sıcak. Termostat **Bir kez kes** ayarında mı ve faz ile rezistansın arasında mı?

## deeper:latching

Kesici kilitlenir: bir kez açılınca sıfırlanana kadar açık kalır. Gerçek bir makinede kolu aşağı bastırmak onu sıfırlar. Burada bunu yeniden **Çalıştır** düğmesine basmak yapar.
