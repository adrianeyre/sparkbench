<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PMS5003**, havadaki parçacıkları sayar. Küçük bir fan, havayı metal kutusunun içinden bir lazerin önünden geçirir ve bir ışık algılayıcısı, toz, duman ve polen zerreleri geçerken parlamaları sayar. Bu sayımlardan PM1.0, PM2.5 ve PM10'u hesaplar: her metreküpte milimetrenin binde 1, 2.5 ve 10'undan küçük parçacıkların kütlesi (µg/m³).

Saniyede bir kez (etkin mod) ya da istendiğinde (pasif mod) seri üzerinden 9600 baud'da 32 baytlık bir mesaj gönderir. Fanı 5 V ister, ama seri pinleri 3.3 V kullanır. SET düşükken uyur; RESET düşükken yeniden başlar. Açıldıktan ya da uyandıktan sonra okumaların doğru olması için fanın oturması yaklaşık 30 saniye sürer.

Duman, polen ya da trafik dumanı konusunda uyaran hava kalitesi izleyicileri için uygundur.
