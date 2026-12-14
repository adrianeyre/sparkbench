<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP23017**, I2C üzerinden on altı pin ekler, sekizer pinlik iki portta: **GPA0**–**GPA7** ve **GPB0**–**GPB7**. Her pin giriş ya da çıkış olabilir ve her giriş zayıf bir pull-up açabilir, bu yüzden toprağa bağlı bir düğme başka bir şey gerektirmez.

Çıkışlar iki yönde de sürer ve bir LED'i her iki taraftan yakabilir. **INTA** ve **INTB**, bir giriş değiştiğinde karta haber verir ve hangi pinin değiştiğini ve portun o anda nasıl göründüğünü hatırlar.

**A0**, **A1** ve **A2** adresini 0x20 ile 0x27 arasında belirler. **RESET** HIGH tutulmalıdır, yoksa çip sıfırlamada kalır ve hiçbir şeye yanıt vermez. 1,8 V ile 5,5 V arasında çalışır.

Büyük düğme panelleri, LED sıraları ve bir kartın sahip olduğundan daha fazla pine ihtiyaç duyan her şey için kullanılır.
