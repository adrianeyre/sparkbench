<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595** är ett skiftregister med lås: ett chip med 16 stift som gör tre stift till åtta utgångar. Du skickar en byte till det en bit i taget. Varje stigande flank på klockstiftet (SRCLK) skiftar in datastiftet (SER), och en stigande flank på låsstiftet (RCLK) kopierar alla åtta bitarna till utgångarna QA till QH på en gång.

Utgångsaktiveringen (OE) måste vara låg för att utgångarna ska driva. QH' skickar bitarna vidare till en andra 595, så att du kan kedja ihop dem.

På motorshielden håller det de åtta riktningsbitarna för de fyra motorerna, inställda av biblioteket `AFMotor` på stift 8, 4 och 12.
