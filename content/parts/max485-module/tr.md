<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX485 modülü**, bir kartın seri portunu **RS-485**'e çevirir: baytları yüzlerce metre öteye, birçok karta taşıyabilen tek bir bükümlü tel çifti, A ve B. Yarı çift yönlüdür, yani aynı anda yalnızca bir modül konuşabilir. Konuşmak için **DE**'yi (sürücü etkin) HIGH yapın, dinlemek için **RE**'yi LOW'a çekin; çoğu kişi DE ile RE'yi kartın tek bir Pinine bağlar: gönderirken HIGH, geri kalan zamanda LOW. DE'yi düşürmeden önce baytların çıkmasını bekleyin (`Serial.flush()`), yoksa mesajın sonu kaybolur.

**DI** kartın TX'ini alır, **RO** ise duyduğunu kartın RX'ine verir. Her modülün **A**'sını A'ya, **B**'sini B'ye bağlayın: yer değiştirirlerse hiçbir şey geçmez. Uzun bir hattın her iki ucunda A ile B arasında bir **120 Ω sonlandırıcı** gerekir. Modülde bir tane takılıdır; hattın ortasındaki her modülde **120 Ω sonlandırıcı takılı** Ayarını kapatın.

**5 V** ile çalışır; DI'si 3.3 V'luk bir kartın TX'ini sorunsuz okur. Kartlar arasındaki uzun seri bağlantılar, Modbus sensörleri ve fabrikalarla seralardaki makineler için uygundur.
