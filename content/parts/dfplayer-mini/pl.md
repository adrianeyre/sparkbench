<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DFPlayer Mini** to malutki odtwarzacz MP3. Odtwarza ponumerowane utwory z karty microSD i ma na pokładzie wzmacniacz 3 W, więc mały głośnik podłączasz wprost do SPK_1 i SPK_2. Płytka steruje nim przez łącze szeregowe 9600 baud, 10-bajtowymi poleceniami, takimi jak „odtwórz utwór 3” albo „głośność 20”. Odtwarzacz odpowiada, na przykład gdy utwór się skończy. BUSY jest w stanie LOW, gdy utwór gra.

Tutaj karta zawiera melodie aplikacji jako utwory 1, 2, 3 i tak dalej, a odtwarzane są jako nuty o przebiegu prostokątnym przez głośnik. Odznacz **Karta microSD włożona** w jego Ustawieniach, by zobaczyć, co robi Program, gdy brakuje karty. IO_1 i IO_2 przeskakują do poprzedniego i następnego utworu, gdy na chwilę połączysz je z GND.

Działa od 3,2 V do 5 V. Przy płytce 5 V włóż rezystor 1 kΩ w linię od TX płytki do RX odtwarzacza. Bez niego odtwarzacz może łapać szumy z płytki, które słychać jako syczenie.
