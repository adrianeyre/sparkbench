<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VEML7700** to czujnik światła, który mierzy w luksach, od słabego światła w ciemnym pokoju (około 0,004 lx na jednostkę) do jasnego słońca (około 120 000 lx). Jego fotodioda ma filtr dopasowany do ludzkiego oka, a drugi, biały kanał widzi całe światło widzialne.

Płytka ma pięć pinów: VIN, 3Vo, GND, SCL i SDA. Dzięki stabilizatorowi działa z 3,3 V albo 5 V, a 3Vo to wyjście tego stabilizatora. Zawsze odpowiada pod adresem I2C 0x10. Płytka wybiera wzmocnienie i czas całkowania: dłuższy czas i większe wzmocnienie widzą słabsze światło.

Nadaje się do światłomierzy, lamp do roślin i wyświetlaczy, które dopasowują się do jasności pokoju.
