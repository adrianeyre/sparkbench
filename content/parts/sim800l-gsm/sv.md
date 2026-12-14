<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SIM800L** är en liten 2G-mobiltelefon på ett kretskort. Ett Program skickar **AT-kommandon** till den via seriell (till exempel `AT+CMGS` för att skicka ett sms) och den kan skicka och läsa **sms**, ringa **samtal** och använda **GPRS** för webbförfrågningar. Här går sms och samtal till **låtsastelefonen**, och webbförfrågningar till **låtsasnätverket**; ett riktigt nätverk används aldrig.

Strömmen är det svåra. VCC behöver **3,4–4,4 V**, till exempel från en Li-jon-cell eller en buck-omvandlare, och måste kunna ge **toppar på 2 A** varje gång den sänder. Ett korts 3,3 V-stift klarar inte det, så spänningen sjunker och modulen får **brownout** och startar om. **5 V skadar den.** Sätt en stor kondensator (ungefär 1000 µF) mellan VCC och GND för att hjälpa till med topparna.

Dess RXD och TXD använder **2,8 V**-logik: stiften på ett 3,3 V-kort passar; från ett 5 V-kort sänker du TX med en spänningsdelare. Använd Stimulus **Mobilsignal** för att försvaga signalen; vid 0 hittar den inte nätverket. Den passar för larm som sms:ar dig, fjärrbrytare och spårare långt från Wi-Fi.
