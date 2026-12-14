<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DFPlayer Mini** er en lille MP3-afspiller. Den afspiller nummererede numre fra et microSD-kort og har en 3 W-forstærker på printet, så en lille højttaler kan sættes direkte over SPK_1 og SPK_2. Et kort styrer den over seriel ved 9600 baud med 10 bytes lange kommandoer som "afspil nummer 3" eller "lydstyrke 20". Afspilleren svarer, for eksempel når et nummer er færdigt. BUSY er LAV, mens et nummer spiller.

Her rummer kortet appens melodier som nummer 1, 2, 3 og så videre, og de spiller som firkantbølge-toner gennem højttaleren. Fjern fluebenet ved **microSD-kort isat** i dens indstillinger for at se, hvad et Program gør, når kortet mangler. IO_1 og IO_2 springer til forrige og næste nummer, når du kort forbinder dem til GND.

Den kører på 3,2 V til 5 V. Med et 5 V-kort skal du sætte en 1 kΩ-modstand i ledningen fra kortets TX til afspillerens RX. Uden den kan afspilleren opfange støj fra kortet, som du hører som hvislen.
