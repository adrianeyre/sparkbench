<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i micro:bit-stil** är ett 3,3 V-kort gjort för att lära sig. På framsidan finns 25 röda lysdioder i ett rutnät på 5 × 5 och två knappar, A och B. Inuti finns en accelerometer, som känner lutning och skakningar, en kompass och en temperatursensor. Under en Körning ställer du in lutning, skakning, kompassriktning och temperatur med dess Stimuli.

Dess stift är guldplattor längs nederkanten. De stora ringarna, 0, 1, 2, 3V och GND, är de som är lätta att koppla; de små plattorna är de andra stiften. Det ligger på Arbetsbänken bredvid kopplingsdäcket. Håll 5 V borta från dess stift.

Du programmerar det i MicroPython: börja med `from microbit import *`, sedan `display.show(Image.HEART)`, `button_a.is_pressed()` eller `accelerometer.get_x()`.
