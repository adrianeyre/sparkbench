<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BMP280** mierzy ciśnienie powietrza i temperaturę. Ciśnienie powietrza to ciężar powietrza nad tobą: około 1013 hPa na poziomie morza, a im wyżej, tym mniej. Płytka, która zna ciśnienie, może więc obliczyć swoją wysokość, mniej więcej 1 m na każde 0,12 hPa. Ciśnienie spada też przed złą pogodą, dlatego barometry zapowiadają deszcz.

Siedzi na małej fioletowej płytce z sześcioma pinami: VCC, GND, SCL, SDA, CSB i SDO. Nie ma stabilizatora, więc działa tylko na 3,3 V: 5 V na VCC go uszkodzi. Gdy CSB zostawisz w spokoju, mówi przez I2C pod adresem 0x76, albo 0x77, jeśli podłączysz SDO do stanu wysokiego. Ściągnij CSB do stanu niskiego, a przełączy się na SPI aż do wyłączenia: SCL staje się zegarem, SDA wejściem danych, a SDO wyjściem danych.

Układ przechowuje własne liczby kalibracyjne. Biblioteka odczytuje je raz i używa ich, by zamienić każdy surowy odczyt na stopnie i paskale.
