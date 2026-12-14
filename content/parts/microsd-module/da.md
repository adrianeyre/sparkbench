<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**microSD-kortmodulet** rummer et microSD-kort, så et kort kan gemme filer på det, for eksempel en log over målinger hvert par sekunder. Kortet taler med kortet over SPI: SCK, MOSI, MISO og CS. Filer, du skriver, vises i panelet **SD-kort**, mens kørslen fortsætter, hvor du kan læse eller hente dem.

Det sidder på et lille blåt print med en seks-polet stikliste: GND, VCC, MISO, MOSI, SCK og CS. Et SD-kort skal have 3,3 V, så printet har en regulator og en niveauskifter. Giv VCC 5 V: Ved 3,3 V kan regulatoren ikke følge med, og kortet forbliver tavst. Indgangspinsene tager 5 V-signaler, og MISO svarer ved 3,3 V, som 5 V-kort stadig læser som højt.

SD-kortet her er foregivet: Det rummer et FAT-lignende filsystem, der lever i kørslen. Tryk på **Nulstil**, og kortet er tomt igen. Tages kortet ud, eller afbrydes strømmen, beholder det sine filer. Et kort skrives i blokke på 512 bytes, så tekst når frem, når filen flushes eller lukkes.
