<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC165** är ett skiftregister som läser åtta ingångar genom tre stift på kortet. Att dra SH/LD̄ lågt kopierar nivåerna på A till H in i chippet i samma ögonblick. Med SH/LD̄ hög igen flyttar varje stigande flank på CLK varje bit ett steg mot QH, så kortet läser dem efter varandra på ett enda stift.

Det är ett 16-poligt chip som matas med 2 till 6 V. CLK INH måste vara låg för att klockan ska fungera; Q̄H ger samma bit inverterad. SER fyller registret från andra änden: koppla den till QH på ett andra 74HC165 så läser kortet sexton ingångar på en gång.

Varje ingång behöver en bestämd nivå, så knappar går med ett pull-up- eller pull-down-motstånd. Det passar för knappaneler, DIP-switchinställningar och tangentbord. I C läser `shiftIn` en byte; i MicroPython klockar du det med `machine.Pin`.
