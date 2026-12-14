<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y1010**, içinden bir delik geçen siyah bir kutuda ucuz, optik bir toz algılayıcısıdır. İçinde kızılötesi bir LED deliğin karşısına ışık tutar ve açılı duran bir ışık algılayıcısı tozun ona doğru saçtığı ışığı yakalar: toz ne kadar çoksa Vo voltajı o kadar yüksektir.

LED yakıp söndürülmelidir: LED'i düşük sürün, 0.28 ms bekleyin, Vo'yu analogRead ile okuyun, sonra LED'i yeniden yüksek bırakın; bunu yaklaşık her 10 ms'de bir yapın. Vo temiz havada yaklaşık 0.9 V'tur ve her 0.1 mg/m³ toz için yaklaşık 0.5 V yükselir. LED beslemesinde (V-LED) 150 Ω'luk bir direnç ve 220 µF'lık bir kondansatör gerekir; olağan adaptör kartlarında bunlar vardır.

Toz alarmları ve hava temizleyici kontrolleri için uygundur.
